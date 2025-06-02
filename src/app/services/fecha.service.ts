import { formatDate } from '@angular/common';
import { Injectable } from '@angular/core';


@Injectable({
    providedIn: 'root'
})
export class FechaService {

    getFecha(fechaString: string): Date {
        return new Date(fechaString)
    }

    getFechaNum(fecha: Date | string): string {
        if (typeof fecha == 'string') {
            fecha = this.getFecha(fecha);
        }

        return formatDate(fecha, 'dd/MM/yyyy', 'en-US');
    }

    getFechaHoraNum(fecha: Date | string): string {
        if (typeof fecha == 'string') {
            fecha = this.getFecha(fecha);
        }
        return formatDate(fecha, 'dd/MM/yyyy h:mm a', 'en-US');
    }

    getFechaHoraFancy(fecha: Date | string) {
        if (typeof fecha == 'string') {
            fecha = this.getFecha(fecha);
        }

        let fechaHoy = new Date(Date.now());
        let dias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

        if (fecha.getDate() == fechaHoy.getDate() && fecha.getMonth() == fechaHoy.getMonth() && fecha.getFullYear() == fechaHoy.getFullYear()) {//si la fecha es del día de hoy
            return "Hoy " + formatDate(fecha, 'H:mm', 'en-US');

        } else if (fecha.getMonth() == fechaHoy.getMonth()) {//si la fecha es de este año  
            return dias[fecha.getDay()] + " " + formatDate(fecha, 'd', 'en-US');

        } else if (fecha.getFullYear() == fechaHoy.getFullYear()) {
            return dias[fecha.getDay()] + " " + formatDate(fecha, 'd/MM', 'en-US');
        }

        return this.getFechaNum(fecha);
    }

    getFechaFancy(fecha: Date | string) {
        if (typeof fecha == 'string') {
            fecha = this.getFecha(fecha);
        }
    
        let fechaHoy = new Date(Date.now());
        let dias = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    
        if (fecha.getDate() == fechaHoy.getDate() && fecha.getMonth() == fechaHoy.getMonth() && fecha.getFullYear() == fechaHoy.getFullYear()) {//si la fecha es del día de hoy
          return "Hoy";
    
        } else if (fecha.getMonth() == fechaHoy.getMonth()) {//si la fecha es de este año  
          return dias[fecha.getDay()] + formatDate(fecha, ' d', 'en-US');
    
        } else if (fecha.getFullYear() == fechaHoy.getFullYear()) {
          return dias[fecha.getDay()] + formatDate(fecha, ', d/MM', 'en-US');
        }
    
        return this.getFechaNum(fecha);
      }
}