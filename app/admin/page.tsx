'use client';

import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, orderBy, updateDoc, doc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase/config';
import { useAuth } from '../../components/AuthProvider';
import { Order, Service, Feedback } from '../../types';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { motion } from 'framer-motion';
import { FaTrash, FaEdit, FaPlus, FaCheck, FaTimes, FaExternalLinkAlt } from 'react-icons/fa';
import { toast } from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'services' | 'feedbacks'>('orders');

  // New Service State
  const [isAddingService, setIsAddingService] = useState(false);
  const [newService, setNewService] = useState({ name: '', description: '', price: 0 });

  useEffect(() => {
    if (user && user.role === 'admin') {
      const fetchData = async () => {
        try {
          const ordersSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
          setOrders(ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);

          const servicesSnap = await getDocs(collection(db, 'services'));
          setServices(servicesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Service[]);

          const feedbacksSnap = await getDocs(query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc')));
          setFeedbacks(feedbacksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Feedback[]);
        } catch (error) {
          console.error("Error fetching data:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      toast.success('Status atualizado!');
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Deseja excluir este pedido?')) return;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      setOrders(orders.filter(o => o.id !== orderId));
      toast.success('Pedido excluído');
    } catch (error) {
      toast.error('Erro ao excluir pedido');
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const docRef = await addDoc(collection(db, 'services'), newService);
      setServices([...services, { id: docRef.id, ...newService }]);
      setIsAddingService(false);
      setNewService({ name: '', description: '', price: 0 });
      toast.success('Serviço adicionado!');
    } catch (error) {
      toast.error('Erro ao adicionar serviço');
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Deseja excluir este serviço?')) return;
    try {
      await deleteDoc(doc(db, 'services', serviceId));
      setServices(services.filter(s => s.id !== serviceId));
      toast.success('Serviço excluído');
    } catch (error) {
      toast.error('Erro ao excluir serviço');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">Acesso Restrito</h2>
        <a href="/" className="text-blue-600 hover:underline">Voltar para a Home</a>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Painel Administrativo</h1>
            <p className="text-slate-500">Gerencie pedidos, serviços e feedbacks</p>
          </div>
          
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            {(['orders', 'services', 'feedbacks'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition ${
                  activeTab === tab ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-blue-600'
                }`}
              >
                {tab === 'orders' ? 'Pedidos' : tab === 'services' ? 'Serviços' : 'Feedbacks'}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="grid gap-6">
            {orders.length === 0 ? (
              <p className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200">Nenhum pedido recebido ainda.</p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col gap-6">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono text-slate-400">#{order.id.slice(0, 8)}</span>
                        <h3 className="font-bold text-slate-900 text-lg">{order.serviceName}</h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                        <p><span className="text-slate-500">Cliente:</span> {order.userName}</p>
                        <p><span className="text-slate-500">WhatsApp:</span> {order.userPhone}</p>
                        <p className="sm:col-span-2"><span className="text-slate-500">Descrição:</span> {order.description}</p>
                        {order.reference && <p className="sm:col-span-2"><span className="text-slate-500">Referência:</span> {order.reference}</p>}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-3 min-w-[150px]">
                      <div className="text-sm font-semibold text-slate-700 mb-1">Alterar Status:</div>
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="recebido">Recebido</option>
                        <option value="em andamento">Em Andamento</option>
                        <option value="finalizado">Finalizado</option>
                      </select>
                      <button 
                        onClick={() => handleDeleteOrder(order.id)}
                        className="text-red-500 text-sm flex items-center gap-2 hover:bg-red-50 px-3 py-2 rounded-lg transition"
                      >
                        <FaTrash size={12} /> Excluir Pedido
                      </button>
                    </div>
                  </div>
                  
                  {order.fileUrl && (
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-sm text-slate-500">Arquivo em anexo disponível</div>
                      <a 
                        href={order.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-100 transition"
                      >
                        <FaExternalLinkAlt size={12} /> Abrir Arquivo
                      </a>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <button 
              onClick={() => setIsAddingService(true)}
              className="w-full py-4 border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center gap-2 text-slate-500 hover:border-blue-400 hover:text-blue-500 transition"
            >
              <FaPlus /> Adicionar Novo Serviço
            </button>

            {isAddingService && (
              <motion.form 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                onSubmit={handleAddService}
                className="bg-white p-6 rounded-2xl shadow-md border border-blue-100 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    required 
                    placeholder="Nome do Serviço" 
                    value={newService.name}
                    onChange={e => setNewService({...newService, name: e.target.value})}
                    className="px-4 py-2 border rounded-lg"
                  />
                  <input 
                    required 
                    type="number" 
                    placeholder="Preço" 
                    value={newService.price}
                    onChange={e => setNewService({...newService, price: Number(e.target.value)})}
                    className="px-4 py-2 border rounded-lg"
                  />
                </div>
                <textarea 
                  required 
                  placeholder="Descrição" 
                  value={newService.description}
                  onChange={e => setNewService({...newService, description: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg"
                />
                <div className="flex gap-2">
                  <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">Salvar</button>
                  <button type="button" onClick={() => setIsAddingService(false)} className="px-6 py-2 text-slate-500 hover:bg-slate-100 rounded-lg">Cancelar</button>
                </div>
              </motion.form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map(service => (
                <div key={service.id} className="bg-white p-6 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-lg mb-2">{service.name}</h3>
                  <p className="text-slate-500 text-sm mb-4 line-clamp-2">{service.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-blue-600">R$ {service.price.toFixed(2)}</span>
                    <button 
                      onClick={() => handleDeleteService(service.id)}
                      className="text-red-500 p-2 hover:bg-red-50 rounded-lg transition"
                    >
                      <FaTrash size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feedbacks Tab */}
        {activeTab === 'feedbacks' && (
          <div className="grid gap-6">
            {feedbacks.length === 0 ? (
              <p className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200">Nenhum feedback recebido ainda.</p>
            ) : (
              feedbacks.map(feedback => (
                <div key={feedback.id} className="bg-white p-6 rounded-2xl border border-slate-200 flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900">{feedback.userName}</h4>
                    <p className="text-slate-600 mt-2 italic">"{feedback.message}"</p>
                    <p className="text-xs text-slate-400 mt-4">{feedback.createdAt?.toDate?.().toLocaleDateString('pt-BR')}</p>
                  </div>
                  <button 
                    onClick={async () => {
                      if (!confirm('Excluir feedback?')) return;
                      await deleteDoc(doc(db, 'feedbacks', feedback.id));
                      setFeedbacks(feedbacks.filter(f => f.id !== feedback.id));
                      toast.success('Feedback excluído');
                    }}
                    className="text-red-500 p-2 hover:bg-red-50 rounded-lg transition"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
