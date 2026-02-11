import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {Ciudad } from '../models/Ciudad';
@Injectable({
  providedIn: 'root'
})
/**
 * servicio usado para rescatar las ciudades
 */
export class CiudadService {
  /**
   * url donde obtengo el json
   * @private string ubicacion de json
   */
  private jsonUrl = '/ciudades.json';

  /**
   * constructor para obtener cuando se inicaliza las ciudades
   * @param http clase utilizada para obtener el json
   */
  constructor(private http: HttpClient) { }

  /**
   * obtiene las ciudades de manera asincrona con un observable
   */
  getCiudades(): Observable<Ciudad[]> {
    return this.http.get<Ciudad[]>(this.jsonUrl);
  }
}
