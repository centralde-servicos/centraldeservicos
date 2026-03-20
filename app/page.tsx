'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase/config';
import { Service, Feedback } from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ServiceCard } from '../components/ServiceCard';
import { OrderModal } from '../components/OrderModal';
import { FaWhatsapp, FaStar } from 'react-icons/fa';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../components/AuthProvider';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

const defaultServices: Service[] = [
  { id: '1', name: 'Logos', description: 'Criação de logos profissionais e modernas.', price: 10 },
  { id: '2', name: 'Criação de Sites', description: 'Sites responsivos e otimizados para SEO.', price: 0 }, // Orçamento
  { id: '3', name: 'Edição de Fotos', description: 'Tratamento de imagem e retoques profissionais.', price: 15 },
  { id: '4', name: 'Convites', description: 'Convites digitais e interativos para eventos.', price: 10 },
  { id: '5', name: 'Currículos', description: 'Design de currículos modernos e estratégicos.', price: 20 },
  { id: '6', name: 'Trabalhos Escolares', description: 'Auxílio na formatação e pesquisa de trabalhos.', price: 10 },
  { id: '7', name: 'Relatórios', description: 'Criação de relatórios corporativos detalhados.', price: 20 },
  { id: '8', name: 'Análise de Código', description: 'Revisão técnica e otimização de sistemas.', price: 20 },
  { id: '9', name: 'Marketing', description: 'Gestão de redes sociais e tráfego pago.', price: 20 },
  { id: '10', name: 'Análise e Desenvolvimento de Sistemas', description: 'Consultoria técnica para projetos de TI.', price: 0 }, // Orçamento
];

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [services, setServices] = useState<Service[]>(defaultServices);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  const handleAcquire = (service: Service) => {
    if (!user) {
      toast.error('Você precisa fazer login para adquirir um serviço!');
      router.push('/login');
      return;
    }
    setSelectedService(service);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const servicesSnapshot = await getDocs(collection(db, 'services'));
        const servicesData = servicesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Service[];
        
        if (servicesData.length > 0) {
          setServices(servicesData);
        }

        const feedbacksSnapshot = await getDocs(query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'), limit(3)));
        setFeedbacks(feedbacksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Feedback[]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-blue-600 to-indigo-700 py-12 md:py-20 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight"
              >
                Central de Serviços
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl md:text-2xl text-blue-100 mb-10"
              >
                "Tudo que você precisa, em um só lugar."
              </motion.p>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Link 
                  href="#servicos" 
                  className="bg-white text-blue-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-50 transition shadow-xl"
                >
                  Ver Serviços
                </Link>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex-1 relative hidden md:block"
            >
              <div className="relative z-10">
                <Image 
                  src="/mascote.png" 
                  alt="Mascote Central de Serviços" 
                  width={500} 
                  height={750} 
                  className="w-auto h-[500px] object-contain drop-shadow-2xl"
                  priority
                />
              </div>
              {/* Decorative background circle */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-500/20 rounded-full blur-3xl -z-0" />
            </motion.div>
          </div>
        </section>

        {/* Services Section */}
        <section id="servicos" className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Nossos Serviços</h2>
              <div className="h-1 w-20 bg-blue-600 mx-auto rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <ServiceCard 
                  key={service.id} 
                  service={service} 
                  onAcquire={handleAcquire} 
                />
              ))}
            </div>
          </div>
        </section>

        {/* Feedbacks Section */}
        {feedbacks.length > 0 && (
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">O que dizem nossos clientes</h2>
                <div className="h-1 w-20 bg-blue-600 mx-auto rounded-full" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {feedbacks.map((feedback) => (
                  <motion.div 
                    key={feedback.id}
                    className="bg-slate-50 p-8 rounded-2xl border border-slate-100 italic text-slate-600 relative"
                  >
                    <div className="flex text-yellow-400 mb-4">
                      <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                    </div>
                    <p className="mb-6">"{feedback.message}"</p>
                    <p className="font-bold text-slate-900 not-italic">- {feedback.userName}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* WhatsApp Floating Button */}
      <a
        href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:bg-green-600 transition-all hover:scale-110 z-50 flex items-center justify-center"
      >
        <FaWhatsapp size={32} />
      </a>

      {/* Order Modal */}
      <OrderModal 
        service={selectedService} 
        onClose={() => setSelectedService(null)} 
      />
    </div>
  );
}
