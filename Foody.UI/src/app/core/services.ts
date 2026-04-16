import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

export interface User { id: number; email: string; role: string; address?: string; }
export interface ProductVariant { id: number; productId: number; product?: Product; size: string; price: number; stockQuantity: number; }
export interface Product { id: number; name: string; description: string; imageUrl: string; categoryId: number; variants: ProductVariant[]; }
export interface Category { id: number; name: string; products: Product[]; }
export interface OrderItem { id: number; orderId: number; productVariantId: number; productVariant: ProductVariant; quantity: number; price: number; }
export interface Order { id: number; orderDate: string; totalAmount: number; deliveryAddress: string; status: string; items: OrderItem[]; }
export interface CartItem { variant: ProductVariant; product: Product; quantity: number; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:5142/api/auth'; // fallback port
  
  public currentUser = signal<User | null>(null);

  constructor(private http: HttpClient) {
    const userJson = localStorage.getItem('user');
    if (userJson) this.currentUser.set(JSON.parse(userJson));
  }

  login(credentials: any) {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
  }

  getToken() { return localStorage.getItem('token'); }

  setSession(user: User, token: string) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser.set(user);
  }
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = 'http://localhost:5142/api/products';
  
  private categoryFilter = new BehaviorSubject<number | null>(null);
  public categoryFilter$ = this.categoryFilter.asObservable();
  
  private searchQuery = new BehaviorSubject<string>('');
  public searchQuery$ = this.searchQuery.asObservable();

  private get headers() { return { Authorization: `Bearer ${localStorage.getItem('token')}` }; }

  constructor(private http: HttpClient) {}
  
  getCategories() { return this.http.get<Category[]>(this.apiUrl); }
  
  addProduct(product: any) {
    return this.http.post<any>(this.apiUrl, product, { headers: this.headers });
  }

  updateProduct(id: number, product: any) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, product, { headers: this.headers });
  }

  deleteProduct(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.headers });
  }
  
  setCategoryFilter(id: number | null) { this.categoryFilter.next(id); }
  setSearchQuery(query: string) { this.searchQuery.next(query); }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  public cartItems = signal<CartItem[]>([]);
  public cartTotal = computed(() => this.cartItems().reduce((acc, item) => acc + (item.variant.price * item.quantity), 0));
  public itemCount = computed(() => this.cartItems().reduce((acc, item) => acc + item.quantity, 0));

  addToCart(product: Product, variant: ProductVariant, qty: number = 1) {
    this.cartItems.update(items => {
      const existing = items.find(i => i.variant.id === variant.id);
      if (existing) {
        if (existing.quantity < variant.stockQuantity) {
            return items.map(i => i.variant.id === variant.id ? { ...i, quantity: i.quantity + qty } : i);
        }
        return items; // Cannot exceed stock
      }
      return [...items, { product, variant, quantity: qty }];
    });
  }

  getQuantity(variantId: number): number {
    const item = this.cartItems().find(i => i.variant.id === variantId);
    return item ? item.quantity : 0;
  }

  updateQuantity(variantId: number, delta: number) {
    this.cartItems.update(items => {
      const index = items.findIndex(i => i.variant.id === variantId);
      if (index !== -1) {
        const newQuantity = items[index].quantity + delta;
        if (newQuantity <= 0) {
          return items.filter(i => i.variant.id !== variantId);
        }
        return items.map(i => i.variant.id === variantId ? { ...i, quantity: newQuantity } : i);
      }
      return items;
    });
  }

  removeFromCart(variantId: number) {
    this.cartItems.update(items => {
      const existing = items.find(i => i.variant.id === variantId);
      if (existing && existing.quantity > 1) {
        return items.map(i => i.variant.id === variantId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return items.filter(i => i.variant.id !== variantId);
    });
  }

  clear() {
    this.cartItems.set([]);
  }
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = 'http://localhost:5142/api/orders';
  constructor(private http: HttpClient, private authService: AuthService) {}

  private get headers() { return { Authorization: `Bearer ${this.authService.getToken()}` }; }

  placeOrder(address: string, items: { productVariantId: number; quantity: number }[]) {
    return this.http.post<any>(`${this.apiUrl}/place`, { deliveryAddress: address, items }, { headers: this.headers });
  }

  getHistory() {
    return this.http.get<Order[]>(`${this.apiUrl}/history`, { headers: this.headers });
  }
}
