'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Service, Order } from '../types';
import { useAuth } from './AuthProvider';
import { useIMask } from 'react-imask';
import { db } from '../lib/firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { FaTimes, FaWhatsapp } from 'react-icons/fa';

interface OrderModalProps {
  service: Service | null;
  onClose: () => void;
}

export const OrderModal = ({ service, onClose }: OrderModalProps) => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);

  // Sincroniza campos se o perfil do usuário carregar depois do modal
  useEffect(() => {
    if (user) {
      if (!name) setName(user.displayName || '');
      if (!phone) setPhone(user.phoneNumber || '');
    }
  }, [user]);

  const { ref: phoneRef, maskRef } = useIMask({
    mask: '(00) 00000-0000',
    onAccept: (value: string) => setPhone(value),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação de telefone
    const rawPhone = maskRef.current?.unmaskedValue || phone.replace(/\D/g, '');
    if (rawPhone.length < 10) {
      toast.error('Por favor, digite um WhatsApp válido');
      return;
    }

    if (!service || !user) {
      toast.error('Você precisa estar logado para fazer um pedido');
      return;
    }
    setLoading(true);

    try {
      const orderData: Omit<Order, 'id'> = {
        userId: user.uid,
        userName: name,
        userPhone: phone,
        serviceName: service.name,
        description,
        reference,
        fileUrl: '',
        status: 'recebido',
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'orders'), orderData);
      
      // WhatsApp message formatting
      const message = `Olá, quero solicitar um serviço:

Nome: ${name}
Número: ${phone}
Serviço: ${service.name}
Descrição: ${description}
Referência: ${reference || 'Nenhuma'}
Arquivo: Enviarei a seguir por aqui no WhatsApp

ID do Pedido: ${docRef.id}`;

      const encodedMessage = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=${encodedMessage}`;

      toast.success('Pedido enviado com sucesso!');
      window.open(whatsappUrl, '_blank');
      onClose();
    } catch (error) {
      console.error(error);
      toast.error('Erro ao processar pedido');
    } finally {
      setLoading(false);
    }
  };

  if (!service) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Solicitar {service.name}</h2>
              <p className="text-slate-500 text-sm">Preencha os dados abaixo para continuar</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition text-slate-400 hover:text-slate-600">
              <FaTimes size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">Seu Nome</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ex: João Silva"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-700">WhatsApp</label>
                <input
                  type="tel"
                  required
                  ref={phoneRef as any}
                  defaultValue={phone}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="(00) 00000-0000"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Descrição do Pedido</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                placeholder="Detalhes sobre o que você precisa..."
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-700">Referência (opcional)</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Link ou descrição de um exemplo"
              />
            </div>

            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-sm text-blue-700 leading-relaxed">
                <strong>Dica:</strong> Você poderá enviar arquivos de referência, fotos ou documentos diretamente pelo WhatsApp após clicar no botão abaixo.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition disabled:opacity-50 mt-4 shadow-lg shadow-blue-200"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FaWhatsapp size={20} />
                  Enviar para o WhatsApp
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
