'use client';

import { motion } from 'framer-motion';
import { Service } from '../types';
import { FaLaptopCode, FaPalette, FaFileInvoice, FaGraduationCap, FaChartLine, FaImage, FaEnvelopeOpenText, FaIdCard, FaBullhorn } from 'react-icons/fa';

interface ServiceCardProps {
  service: Service;
  onAcquire: (service: Service) => void;
}

const iconMap: { [key: string]: any } = {
  'Logos': FaPalette,
  'Criação de Sites': FaLaptopCode,
  'Edição de Fotos': FaImage,
  'Convites': FaEnvelopeOpenText,
  'Currículos': FaIdCard,
  'Trabalhos Escolares': FaGraduationCap,
  'Relatórios': FaFileInvoice,
  'Análise de Código': FaLaptopCode,
  'Marketing': FaBullhorn,
  'Análise e Desenvolvimento de Sistemas': FaChartLine,
};

export const ServiceCard = ({ service, onAcquire }: ServiceCardProps) => {
  const Icon = iconMap[service.name] || FaLaptopCode;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full"
    >
      <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-blue-600">
        <Icon size={24} />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2 leading-tight">{service.name}</h3>
      <p className="text-slate-600 text-sm mb-6 flex-grow">{service.description}</p>
      <div className="flex items-center justify-between mt-auto">
        <span className="text-lg font-semibold text-blue-600">
          {service.price === 0 ? 'Orçamento' : `R$ ${service.price.toFixed(2)}`}
        </span>
        <button
          onClick={() => onAcquire(service)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
        >
          Adquirir
        </button>
      </div>
    </motion.div>
  );
};
