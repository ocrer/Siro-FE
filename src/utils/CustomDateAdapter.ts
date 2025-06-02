import { Injectable } from "@angular/core";
import { NgbDateStruct } from "@ng-bootstrap/ng-bootstrap";

@Injectable()
export class CustomDateAdapter {

  /*
    Se necesita implementar esta Adapter de DateTime
    Para que se pueda convertir a un formato de string "yyyy/MM/DD"
    de lo contrario cuando se obtiene la fecha lo debuelve como un objeto
   */
  fromModel(value: string | null): NgbDateStruct | null
  {
    if (!value)
      return null
    let parts= value.split('/');
    return {year:+parts[0],month:+parts[1],day:+parts[2]} as NgbDateStruct
  }

  toModel(date: NgbDateStruct | null): string | null// from internal model -> your mode
  {
    /*
        A qui se escructura el formato de la fecha -> se puede establecer como lo necesitemos

        Este es un ejemplo de como devuelve el formato que necesitemos
        return date?date.year+"/"+('0'+date.month).slice(-2)+"/"+('0'+date.day).slice(-2):null
     */
    return date?date.year+"/"+('0'+date.month).slice(-2)+"/"+('0'+date.day).slice(-2):null
  }

}
