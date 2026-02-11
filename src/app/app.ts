import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { CiudadService } from './service/Ciudad.service';
import { Ciudad } from './models/Ciudad';
import { Desplazamiento } from './models/Desplazamiento';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  providers: [CiudadService],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  // formulario para validaciones
  desplazamientoForm!: FormGroup;

  // numero de horas totales
  horas: number = 0;
  // numero de km totales
  kmActual: number = 0;

  // Lista de ciudades del json
  ciudades: Ciudad[] = [];
  // lista de desplazamientos en la tabla
  desplazamientos: Desplazamiento[] = [];

  // Errores de validación
  erroresValidacion: string[] = [];

  // clave pa poder usar el local storage
  private readonly STORAGE_KEY = 'desplazamientos';

  /**
   * contructor que inicializa la clase
   * @param fb formulario para validar
   * @param ciudadService servicio que obtenia las ciudades
   */
  constructor(
    private fb: FormBuilder,
    private ciudadService: CiudadService
  ) {}

  /**
   * init que realiza inicializa el formulario y carga los desplazamientos del local storage
   */
  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarDesplazamientos();

    this.ciudadService.getCiudades().subscribe(
      (data: Ciudad[]) => {
        this.ciudades = data;
      },
      (error) => {
        console.error('Error al cargar ciudades:', error);
      }
    );

    this.desplazamientoForm.get('horaInicio')?.valueChanges.subscribe(() => this.calcularHoras());
    this.desplazamientoForm.get('horaFinal')?.valueChanges.subscribe(() => this.calcularHoras());
    this.desplazamientoForm.get('ciudad')?.valueChanges.subscribe(() => this.onCiudadChange());
  }

  /**
   * para inizializar el formulario y darle las validaciones necesarias
   */
  inicializarFormulario(): void {
    this.desplazamientoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      dni: ['', [Validators.required, this.dniValidator()]],
      horaInicio: ['', [Validators.required]],
      horaFinal: ['', [Validators.required]],
      fecha: ['', [Validators.required, this.fechaValidator()]],
      ciudad: ['', [Validators.required]]
    });
  }

  /**
   * carga los datos del local storage automaticamente
   * @private
   */
  private cargarDesplazamientos(): void {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      try {
        this.desplazamientos = JSON.parse(data);
      } catch (error) {
        console.error('Error al cargar datos del localStorage:', error);
        this.desplazamientos = [];
      }
    }
  }

  /**
   * guardalos datos de la tabla al local storage
   * @private
   */
  private guardarDesplazamientos(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.desplazamientos));
  }

  /**
   * validacion que realizo antes de grabar principalmente por le local storage
   */
  validarParaGrabar(): boolean {
    this.erroresValidacion = [];

    // Validar que hay desplazamientos
    if (this.desplazamientos.length === 0) {
      this.erroresValidacion.push('No hay desplazamientos registrados en la tabla.');
    }

    // Validar nombre
    const nombreControl = this.desplazamientoForm.get('nombre');
    if (!nombreControl?.value) {
      this.erroresValidacion.push('El nombre es obligatorio.');
    } else if (nombreControl.value.length < 2 || nombreControl.value.length > 100) {
      this.erroresValidacion.push('El nombre debe tener entre 2 y 100 caracteres.');
    }

    // Validar DNI
    const dniControl = this.desplazamientoForm.get('dni');
    if (!dniControl?.value) {
      this.erroresValidacion.push('El DNI es obligatorio.');
    } else if (dniControl.invalid) {
      this.erroresValidacion.push('El DNI no es válido (formato: 8 números + letra).');
    }

    // Validar hora inicio
    const horaInicioControl = this.desplazamientoForm.get('horaInicio');
    if (!horaInicioControl?.value) {
      this.erroresValidacion.push('La hora de inicio es obligatoria.');
    }

    // Validar hora final
    const horaFinalControl = this.desplazamientoForm.get('horaFinal');
    if (!horaFinalControl?.value) {
      this.erroresValidacion.push('La hora final es obligatoria.');
    }

    // Validar que hora final > hora inicio
    if (horaInicioControl?.value && horaFinalControl?.value && !this.horasValidas) {
      this.erroresValidacion.push('La hora final debe ser mayor que la hora de inicio.');
    }

    return this.erroresValidacion.length === 0;
  }

  /**
   * funcion que muestra la modal de error o la de grabado en funcion de si pasa las validaciones
   */
  intentarGrabar(): void {
    if (this.validarParaGrabar()) {
      // Si la validación pasa, abrir modal de grabar
      const modalGrabar = document.getElementById('modal_grabar') as HTMLDialogElement;
      modalGrabar?.showModal();
    } else {
      // Si hay errores, abrir modal de errores
      const modalError = document.getElementById('modal_error') as HTMLDialogElement;
      modalError?.showModal();
    }
  }

  /**
   * validador personalizado del dni
   */
  dniValidator(): (control: AbstractControl) => ValidationErrors | null {
    return (control: AbstractControl): ValidationErrors | null => {
      const dni = control.value;
      if (!dni) return null;

      const dniRegex = /^[0-9]{8}[A-Za-z]$/;
      if (!dniRegex.test(dni)) {
        return { dniInvalido: true };
      }

      const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
      const numero = parseInt(dni.substr(0, 8), 10);
      const letra = dni.substr(8, 1).toUpperCase();

      if (letras.charAt(numero % 23) !== letra) {
        return { dniLetraInvalida: true };
      }

      return null;
    };
  }

  /**
   * validador personalizado de la fecha
   */
  fechaValidator(): (control: AbstractControl) => ValidationErrors | null {
    return (control: AbstractControl): ValidationErrors | null => {
      const fecha = control.value;
      if (!fecha) return null;

      const fechaRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
      if (!fechaRegex.test(fecha)) {
        return { fechaInvalida: true };
      }

      return null;
    };
  }

  /**
   * calcula las horas totales si dependiendo sobre todo si la hora de inicio es menor que la de finalizacion
   */
  calcularHoras(): void {
    const horaInicio = this.desplazamientoForm.get('horaInicio')?.value;
    const horaFinal = this.desplazamientoForm.get('horaFinal')?.value;

    if (horaInicio && horaFinal) {
      const [horasInicio, minutosInicio] = horaInicio.split(':').map(Number);
      const [horasFinalNum, minutosFinal] = horaFinal.split(':').map(Number);

      const inicio = horasInicio * 60 + minutosInicio;
      const final = horasFinalNum * 60 + minutosFinal;

      if (final > inicio) {
        this.horas = (final - inicio) / 60;
      } else {
        this.horas = 0;
      }
    } else {
      this.horas = 0;
    }
  }


  // validador personalizado para las horas
  get horasValidas(): boolean {
    const horaInicio = this.desplazamientoForm.get('horaInicio')?.value;
    const horaFinal = this.desplazamientoForm.get('horaFinal')?.value;
    return horaInicio && horaFinal && this.horas > 0;
  }
  // metodo que cambia los quilometros en funcion de la ciudad seleccionada o si se ha cambiado
  onCiudadChange(): void {
    const ciudadSeleccionada = this.desplazamientoForm.get('ciudad')?.value;
    const ciudad = this.ciudades.find(c => c.ciudad === ciudadSeleccionada);
    if (ciudad) {
      this.kmActual = ciudad.km;
    } else {
      this.kmActual = 0;
    }
  }
  // activa el boton cuando es valido tanto la ciudad como las horas
  botonAniadirActivo(): boolean {
    return this.desplazamientoForm.valid && this.horasValidas;
  }
  // añade el desplazamiento a la tabla
  aniadirDesplazamiento(): void {
    if (this.botonAniadirActivo()) {
      const formValue = this.desplazamientoForm.value;
      const importe = this.kmActual * 0.23;

      const nuevoDesplazamiento: Desplazamiento = {
        nombre: formValue.nombre,
        dni: formValue.dni,
        horaInicio: formValue.horaInicio,
        horaFinal: formValue.horaFinal,
        horas: parseFloat(this.horas.toFixed(2)),
        fecha: formValue.fecha,
        ciudad: formValue.ciudad,
        km: this.kmActual,
        importe: parseFloat(importe.toFixed(2))
      };

      this.desplazamientos.push(nuevoDesplazamiento);
      this.guardarDesplazamientos();
      this.limpiarFormulario();
    }
  }
  // limpia los datos del formulario
  limpiarFormulario(): void {
    this.desplazamientoForm.patchValue({
      fecha: '',
      ciudad: ''
    });
    this.kmActual = 0;
    this.desplazamientoForm.get('fecha')?.markAsUntouched();
    this.desplazamientoForm.get('ciudad')?.markAsUntouched();
  }
  // muestra la suma de todos los quilometros en la tabla
  get kmTotales(): number {
    return this.desplazamientos.reduce((sum, d) => sum + d.km, 0);
  }
  // multiplica el total de kilometros por 0.23 para obtener el costo
  get importeTotal(): number {
    return parseFloat((this.kmTotales * 0.23).toFixed(2));
  }
  // elimina un desplazamiento de la tabla
  eliminarDesplazamiento(index: number): void {
    this.desplazamientos.splice(index, 1);
    this.guardarDesplazamientos();
  }

  get f() {
    return this.desplazamientoForm.controls;
  }
  // para mostrar el nombre en la modal
  get nombre(): string {
    return this.desplazamientoForm.get('nombre')?.value || '';
  }
  // para mostrar el dni en la modal
  get dni(): string {
    return this.desplazamientoForm.get('dni')?.value || '';
  }
}
