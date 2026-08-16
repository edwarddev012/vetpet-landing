import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    // Inicializa el cliente usando las variables de entorno de tu proyecto Angular
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  /**
   * Obtiene todos los registros de cualquier tabla especificada.
   * Permite pasar un tipo genérico <T> opcional para mantener el tipado estricto en Angular.
   */
  async getDatos<T = any>(tabla: string): Promise<T[]> {
    try {
      const { data, error } = await this.supabase.from(tabla).select('*');

      if (error) {
        throw error;
      }

      return (data as T[]) || [];
    } catch (error) {
      console.error(`[SupabaseService] Error al consultar la tabla "${tabla}":`, error);
      throw error; // Re-lanzamos el error para que el componente también pueda manejarlo
    }
  }
}
