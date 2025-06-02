import { Injectable } from '@angular/core';
import { Estado, TipoEstado, Usuario } from '../models/db-models/DB-models.model';
import { GanttData } from '../models/gantt-data.model';
import { useAnimation } from '@angular/animations';

@Injectable({
  providedIn: 'root'
})
export class GanttService {

  constructor() { }

  getSettings(): GanttData {
    let ganttData: GanttData = {
      dataSource: [],
      taskFields: {//datos a incluir en las tareas
        id: 'TaskID',
        name: 'TaskName',
        startDate: 'StartDate',
        endDate: 'EndDate',
        progress: 'progress',
        usuario: 'usuario'
      },
      columns: [//ajustes de las columnas a mostrar
        { field: 'TaskID', width: '70' },
        { field: 'TaskName', headerText: 'Descripción', width: '250', clipMode: 'EllipsisWithTooltip' },
        { field: 'usuario', headerText: 'Autor', width: '200', clipMode: 'EllipsisWithTooltip' },
        { field: 'StartDate', width: '120' },
        { field: 'EndDate', width: '120' },
        { field: 'progress', width: '0' }//no mostrar esta columna, solo existe para el color
      ],
      timelineSettings: {
        timelineViewMode: 'Week',
        weekStartDay: 1
      },
      tooltipSettings: {
        showTooltip: true
      },
      splitterSettings: {//donde posicionar separador
        columnIndex: 2
      }
    }

    return ganttData
  }

  parseData(estados: Estado[], tipos: TipoEstado[], usuarios: Usuario[]): any {

    const data: object[] = [];
    
    let contadorID = 1;
    let nombre: string;
    let fechaFin: Date;
    let progress: number;
    let usuario: Usuario | undefined;
    let autor: string;
    estados.forEach((estado, index) => {

      if (index == 0 || estados[index - 1].tipo < estado.tipo) {//si es el primero, o el estado avanzó
        nombre = tipos.find(tipo => tipo.id_tipo == estado.tipo)?.nombre || "N/A";//usar nombre avance
      } else {                                                    //si el estado volvio
        nombre = tipos.find(tipo => tipo.id_tipo == estado.tipo)?.nombre_devolucion || "N/A";//usar nombre de devolucion
      }

      if (index < estados.length - 1) {//si no es el ultimo en la lista
        fechaFin = new Date(estados[index + 1].fecha);//tomar fecha de siguiente estado
        progress = 100;
      } else if (estado.tipo != 11) {//si es el ultimo y no es estado de salida
        fechaFin = new Date();//tomar fecha de hoy (sin terminar)
        progress = 0;
      }else{//si es el estado de salida y ultimo en la lista
        fechaFin = new Date(estado.fecha);//tomar fecha de inicio (terminado)
        progress = 100;
      }

      usuario = usuarios.find(usuario => usuario.id == estado.id_usuario)
      autor = usuario ? usuario.first_name + ' ' + usuario.last_name : "No encontrado";//asignando nombre de autor

      data.push({
        TaskID: contadorID,
        TaskName: nombre,
        StartDate: new Date(estado.fecha),
        EndDate: fechaFin,
        usuario: autor,
        progress: progress
      })

      contadorID++;
    })

    return data;
  }
}
