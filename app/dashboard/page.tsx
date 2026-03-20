'use client';

import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase/config';
import { useAuth } from '../../components/AuthProvider';
import { Order, User } from '../../types';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { motion } from 'framer-motion';
import { FaBoxOpen, FaClock, FaCheckCircle, FaExternalLinkAlt, FaUserEdit, FaWhatsapp } from 'react-icons/fa';
import { useIMask } from 'react-imask';
import { toast } from 'react-hot-toast';

export default function UserDashboard() {
  const { user, updateProfile, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.displayName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phoneNumber || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const { ref: phoneRef, maskRef } = useIMask({
    mask: '(00) 00000-0000',
    onAccept: (value: string) => setProfilePhone(value),
  });

  useEffect(() => {
    if (user) {
      setProfileName(user.displayName || '');
      setProfilePhone(user.phoneNumber || '');
      const fetchOrders = async () => {
        try {
          const q = query(
            collection(db, 'orders'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );
          const querySnapshot = await getDocs(q);
          setOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);
        } catch (error) {
          console.error("Error fetching orders:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-4 text-center">
          <div>
            <h2 className="text-2xl font-bold mb-4">Você precisa estar logado</h2>
            <a href="/login" className="text-blue-600 hover:underline">Ir para login</a>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Pega o valor atual direto da máscara para garantir que não esteja vazio
    const currentPhone = maskRef.current?.value || profilePhone;
    const rawPhone = maskRef.current?.unmaskedValue || currentPhone.replace(/\D/g, '');

    if (!profileName.trim()) {
      toast.error('O nome não pode estar vazio');
      return;
    }
    
    if (rawPhone.length < 10) {
      toast.error('Por favor, digite um WhatsApp válido');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        displayName: profileName.trim(),
        phoneNumber: currentPhone, // Salva o valor capturado da máscara
      });
      setIsEditingProfile(false);
      toast.success('Perfil atualizado!');
    } catch (error) {
      toast.error('Erro ao salvar perfil');
    } finally {
      setSavingProfile(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'recebido': return <FaBoxOpen className="text-blue-500" />;
      case 'em andamento': return <FaClock className="text-yellow-500" />;
      case 'finalizado': return <FaCheckCircle className="text-green-500" />;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Minha Conta</h1>
            <p className="text-slate-500">Gerencie seus dados e acompanhe seus pedidos</p>
          </div>

          <motion.div 
            layout
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 w-full md:max-w-md"
          >
            {!isEditingProfile ? (
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">{user.displayName || 'Sem nome'}</h3>
                  <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                    <FaWhatsapp className="text-green-500" />
                    {user.phoneNumber || 'WhatsApp não configurado'}
                  </div>
                </div>
                <button 
                  onClick={() => setIsEditingProfile(true)}
                  className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all"
                >
                  <FaUserEdit size={20} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">WhatsApp</label>
                  <input
                    type="tel"
                    required
                    ref={phoneRef as any}
                    defaultValue={profilePhone}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold text-sm hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {savingProfile ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(false);
                      setProfileName(user.displayName || '');
                      setProfilePhone(user.phoneNumber || '');
                    }}
                    className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl text-sm font-bold"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>

        <div className="mb-8 pt-8 border-t border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">Meus Pedidos</h2>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <FaBoxOpen size={32} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhum pedido encontrado</h3>
            <p className="text-slate-500 mb-6">Você ainda não realizou nenhum pedido em nossa plataforma.</p>
            <a href="/" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition">
              Explorar Serviços
            </a>
          </div>
        ) : (
          <div className="grid gap-6">
            {orders.map((order) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={order.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl">
                    {getStatusIcon(order.status)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{order.serviceName}</h3>
                    <p className="text-slate-500 text-sm mb-2">Solicitado em: {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString('pt-BR') : 'Recentemente'}</p>
                    <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                      {order.status}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  {order.fileUrl && (
                    <a
                      href={order.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition"
                    >
                      <FaExternalLinkAlt size={12} />
                      Ver Arquivo
                    </a>
                  )}
                  <button
                    onClick={() => {
                      const message = `Olá, gostaria de saber sobre o status do meu pedido de ${order.serviceName} (ID: ${order.id})`;
                      window.open(`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-bold hover:bg-green-100 transition"
                  >
                    Suporte WhatsApp
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
