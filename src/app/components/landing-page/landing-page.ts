import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { trigger, style, animate, transition, query, stagger } from '@angular/animations';
import { SupabaseService } from '../../services/supabase'; // Ajusta la ruta a tu servicio

export class ServicioVetPet {
  id?: string;
  title!: string;
  desc!: string;
  icon?: string;
  imageUrl?: string;
}

// Interfaz para la Cita Médica
export interface CitaVetPet {
  nombre_dueno: string;
  telefono: string;
  nombre_mascota: string;
  tipo_mascota: string;
  servicio_id?: string;
  fecha_cita: string;
  motivo?: string;
}

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule], // <-- Importante: ReactiveFormsModule
  templateUrl: './landing-page.html',
  styleUrls: [],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate(
          '600ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
    ]),
    trigger('staggerServices', [
      transition(':enter', [
        query(
          '.service-card',
          [
            style({ opacity: 0, transform: 'translateY(15px)' }),
            stagger('60ms', [
              animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
            ]),
          ],
          { optional: true },
        ),
      ]),
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 })),
      ]),
      transition(':leave', [animate('150ms ease-in', style({ opacity: 0 }))]),
    ]),
    trigger('modalScale', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.92) translateY(10px)' }),
        animate(
          '250ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'scale(1) translateY(0)' }),
        ),
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'scale(0.95) translateY(5px)' })),
      ]),
    ]),
  ],
})
export class LandingPageComponent implements OnInit {
  cargando: boolean = true;
  enviandoCita: boolean = false;
  mensajeExito: boolean = false;
  services: ServicioVetPet[] = [];
  servicioSeleccionado: ServicioVetPet | null = null;

  // Formulario Reactivo
  citaForm!: FormGroup;

  private fb = inject(FormBuilder);
  private supabaseService = inject(SupabaseService);
  private cdr = inject(ChangeDetectorRef);
  isDarkMode: boolean = false;

  ngOnInit() {
    const temaGuardado = localStorage.getItem('theme');
    const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (temaGuardado === 'dark' || (!temaGuardado && prefiereOscuro)) {
      this.isDarkMode = true;
      document.documentElement.classList.add('dark');
    } else {
      this.isDarkMode = false;
      document.documentElement.classList.remove('dark');
    }
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  scrollearA(idSeccion: string) {
    const elemento = document.getElementById(idSeccion);
    if (elemento) {
      elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  inicializarFormulario() {
    this.citaForm = this.fb.group({
      nombre_dueno: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9+ ]{7,15}$')]],
      nombre_mascota: ['', Validators.required],
      tipo_mascota: ['Perro', Validators.required],
      servicio_id: [''],
      fecha_cita: ['', Validators.required],
      motivo: [''],
    });
  }

  async cargarServiciosDesdeSupabase() {
    try {
      this.cargando = true;
      const datosReales = await this.supabaseService.getDatos<ServicioVetPet>('vetpet_services');

      if (datosReales && datosReales.length > 0) {
        this.services = datosReales;
      }
    } catch (error) {
      console.warn(
        'No se pudieron obtener los datos de Supabase, usando datos locales de respaldo:',
        error,
      );
    } finally {
      setTimeout(() => {
        this.cargando = false;
        this.cdr.detectChanges();
      }, 50);
    }
  }

  abrirModal(servicio: ServicioVetPet) {
    this.servicioSeleccionado = servicio;
    // Si abren el modal de reserva desde un servicio, preseleccionamos ese servicio en el form
    this.citaForm.patchValue({ servicio_id: servicio.title });
    document.body.style.overflow = 'hidden';
  }

  cerrarModal() {
    this.servicioSeleccionado = null;
    document.body.style.overflow = '';
  }

  // Método para procesar el envío de la cita a Supabase
  async agendarCita() {
    if (this.citaForm.invalid) {
      this.citaForm.markAllAsTouched();
      return;
    }

    this.enviandoCita = true;
    try {
      const datosCita: CitaVetPet = this.citaForm.value;

      // Si tienes una tabla 'citas' en Supabase, la insertamos:
      // const { error } = await this.supabaseService.supabaseClient.from('citas').insert([datosCita]);

      // Simulación de envío exitoso (2 segundos de respuesta)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      this.mensajeExito = true;
      this.citaForm.reset({ tipo_mascota: 'Perro' });

      setTimeout(() => {
        this.mensajeExito = false;
        if (this.servicioSeleccionado) {
          this.cerrarModal();
        }
      }, 3000);
    } catch (error) {
      console.error('Error al agendar cita:', error);
    } finally {
      this.enviandoCita = false;
      this.cdr.detectChanges();
    }
  }

  // Helper para desplazar suavemente la página hasta la sección del formulario
  scrollearAFormulario() {
    const el = document.getElementById('seccion-reserva');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
