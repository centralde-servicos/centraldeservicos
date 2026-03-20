export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface User {
  uid: string;
  email: string;
  phoneNumber?: string;
  displayName?: string;
  role: 'admin' | 'user';
  createdAt: any;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  serviceName: string;
  description: string;
  reference?: string;
  fileUrl?: string;
  status: 'recebido' | 'em andamento' | 'finalizado';
  createdAt: any;
}

export interface Feedback {
  id: string;
  userName: string;
  message: string;
  createdAt: any;
}
