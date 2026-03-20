'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './AuthProvider';
import { toast } from 'react-hot-toast';
import { useIMask } from 'react-imask';
import Image from 'next/image';

export const NameOnboarding = () => {
  const { user, updateProfile, loading: authLoading } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const { ref: phoneRef, maskRef } = useIMask({
    mask: '(00) 00000-0000',
    onAccept: (value: string) => setPhone(value),
  });

  useEffect(() => {
    if (!authLoading && user) {
      const currentPhone = user.phoneNumber || '';
      const cleanPhone = currentPhone.replace(/\D/g, '');
      const hasName = !!user.displayName && user.displayName.trim().length > 0;
      
      // Validação do telefone: deve ter pelo menos 10 dígitos e não ser o número de exemplo "0000000000"
      const hasPhone = cleanPhone.length >= 10 && 
                       !cleanPhone.includes('00000000') &&
                       cleanPhone !== '00000000000';

      if (hasName && hasPhone) {
        setShow(false);
      } else {
        // Se já tivermos algum dado, preenchemos os campos
        if (!name && user.displayName) setName(user.displayName);
        if (!phone && user.phoneNumber) setPhone(user.phoneNumber);
        setShow(true);
      }
    } else {
      setShow(false);
    }
  }, [user, authLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Pega o valor atual direto da máscara para garantir que não esteja vazio
      const currentPhone = maskRef.current?.value || phone;
      const rawPhone = maskRef.current?.unmaskedValue || currentPhone.replace(/\D/g, '');

      if (!name.trim()) {
        toast.error('Por favor, digite seu nome');
        setLoading(false);
        return;
      }
      
      if (rawPhone.length < 10 || rawPhone.replace(/0/g, '').length === 0) {
        toast.error('Por favor, digite um WhatsApp válido');
        setLoading(false);
        return;
      }

      await updateProfile({ 
        displayName: name.trim(),
        phoneNumber: currentPhone // Salva o valor capturado da máscara
      });
      
      toast.success('Perfil atualizado com sucesso!');
      // Pequeno delay para garantir que o estado do usuário atualizou
      setTimeout(() => setShow(false), 500);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao atualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 text-center"
          >
            <div className="mb-6">
              <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="w-full h-full bg-blue-100 rounded-full overflow-hidden flex items-center justify-center border-4 border-white shadow-sm">
                  <Image 
                    src="/login.png" 
                    alt="Mascote" 
                    width={96} 
                    height={96} 
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-white w-10 h-10 rounded-full flex items-center justify-center text-2xl shadow-md border-2 border-blue-50">
                  👋
                </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Seja bem-vindo!</h2>
              <p className="text-slate-500 mt-2">
                Para uma melhor experiência, como gostaria de ser chamado?
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Como devemos te chamar?</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-lg bg-slate-50 focus:bg-white transition-all"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Seu WhatsApp</label>
                <input
                  type="tel"
                  required
                  ref={phoneRef as any}
                  defaultValue={phone}
                  placeholder="(00) 00000-0000"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-lg bg-slate-50 focus:bg-white transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50 shadow-lg shadow-blue-200 mt-4"
              >
                {loading ? 'Salvando...' : 'Finalizar Perfil'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
