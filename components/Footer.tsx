export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold text-blue-400 mb-4">Central de Serviços</h3>
            <p className="text-slate-400">
              Tudo que você precisa, em um só lugar. Soluções digitais modernas para você e sua empresa.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Serviços</h4>
            <ul className="space-y-2 text-slate-400">
              <li>Criação de Sites</li>
              <li>Logos</li>
              <li>Marketing</li>
              <li>Análise de Código</li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Contato</h4>
            <p className="text-slate-400">Atendimento via WhatsApp</p>
            <p className="text-slate-400">Disponível de Segunda a Sexta</p>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500">
          <p>&copy; {new Date().getFullYear()} Central de Serviços. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};
