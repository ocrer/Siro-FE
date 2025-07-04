import * as XLSX from 'xlsx';
import { FechaService } from '../services/fecha.service';

export async function generarExcelReporteria(solicitudesBandeja: any[], fechaService: FechaService): Promise<void> {
  return new Promise((resolve) => {
    // Transformar los datos
    const dataExcel: any[] = [];

    solicitudesBandeja.forEach((solicitud, index) => {
      try {
        const row = {
          'Formulario de solicitud': `${solicitud.id}`,
          'Solicitante': `${solicitud.solicitante?.first_name || ''} ${solicitud.solicitante?.last_name || ''}`,
          'Usuario Asignado': `${solicitud.usuario_asignado?.first_name || ''} ${solicitud.usuario_asignado?.last_name || ''}`,
          'Fecha': `${fechaService.getFechaHoraFancy(solicitud.created_at)}`,
          'Estado': `(${solicitud.status_detalle?.id}) ${solicitud.status_detalle?.descripcion}`,
          'Tipo Trámite': `${getTipoTramiteLabel(solicitud.tipo_tramite)}`
        };
        dataExcel.push(row);
      } catch (error) {
        console.error('Error al procesar solicitud en el índice', index, error);
      }
    });

    // Crear hoja de cálculo desde los datos
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataExcel);

    // Ajustar ancho de columnas
    worksheet['!cols'] = [
      { wch: 40 }, // Formulario de solicitud
      { wch: 25 }, // Solicitante
      { wch: 30 }, // Usuario Asignado
      { wch: 15 }, // Fecha
      { wch: 60 }, // Estado
      { wch: 25 }  // Tipo Trámite
    ];

    // Crear libro y agregar la hoja
    const workbook: XLSX.WorkBook = {
      Sheets: { 'Reportería': worksheet },
      SheetNames: ['Reportería']
    };

    // Guardar el archivo Excel
    XLSX.writeFile(workbook, 'reportes-solicitud.xlsx');

    resolve();
  });
}

// Función auxiliar para traducir códigos de tipo de trámite
function getTipoTramiteLabel(code: string = ''): string {
  const folioTypes = [
    { value: 'All', label: 'Todas' },
    { value: 'A', label: 'Solicitud de arrendamiento' },
    { value: 'C', label: 'Cesión' },
    { value: 'P', label: 'Prórroga' },
    { value: 'S', label: 'Sucesión' }
  ];
  const match = folioTypes.find(f => f.value === code);
  return match ? match.label : code;
}
