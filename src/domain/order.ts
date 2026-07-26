export interface Order {
    id: string;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED'; 
    totalCents: number; 
    createdAt: Date; 
    updatedAt: Date; 
    items: OrderItem[];
}

export interface OrderItem {
    id: string; 
    orderId: string;
    productId: string; 
    quantity: number; 
    unitPriceCents: number; 
}

export interface CreateOrderItemInput {
    productId: string; 
    quantity: number; 
}

export interface CreateOrderInput {
    items: CreateOrderItemInput[]; 
}

export interface OrderRepository {
    create(data: CreateOrderInput): Promise<Order>;
    findById(id: string): Promise<Order | null>;
}




