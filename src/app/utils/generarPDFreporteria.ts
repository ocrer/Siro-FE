import jsPDF from 'jspdf';
import 'jspdf-autotable';
import {FechaService} from "../services/fecha.service";

export async function generarPDFreporteria(solicitudesBandeja: any, fechaService: FechaService): Promise<void> {

  return new Promise((resolve) => {

    // Crear un nuevo documento PDF
    const doc = new jsPDF({
      orientation: 'landscape'
    });

    // Encabezado
    doc.setFontSize(12);
    doc.text(`Reporteria de solicitudes` , 10, 18);

    // Definir las columnas
    const columns = [
      { header: 'Formulario de solicitud', dataKey: 'id' },
      { header: 'Solicitante', dataKey: 'solicitante' },
      { header: 'Usuario Asignado', dataKey: 'asignado' },
      { header: 'Fecha', dataKey: 'created_at' },
      { header: 'Estado', dataKey: 'descripcion' },
      { header: 'Tipo Trámite', dataKey: 'tipo_tramite' },
    ];

    let rowBody: any = [];
    solicitudesBandeja.forEach((solicitud, index) => {
      try {
        let solicitudBody = {
          id: `${solicitud.id}`,
          solicitante: `${solicitud.solicitante?.first_name || ''} ${solicitud.solicitante?.last_name || ''}`,
          asignado: `${solicitud.usuario_asignado?.first_name || ''} ${solicitud.usuario_asignado?.last_name || ''}`,
          created_at: `${fechaService.getFechaHoraFancy(solicitud.created_at)}`,
          descripcion: `(${solicitud.status_detalle?.id}) ${solicitud.status_detalle?.descripcion}`,
          tipo_tramite: `${getTipoTramiteLabel(solicitud.tipo_tramite)}`
        };
        rowBody.push(solicitudBody);
      } catch (error) {
        console.error("Error al procesar solicitud en el índice", index, error);
      }
    });


    doc.autoTable({
      columns,
      body: rowBody,
      startY: 22,
      styles: {
        cellPadding: 3,
        overflow: 'linebreak',
      },
    });

    doc.save(`reportes-solicitud.pdf`);

    // const blob = doc.output('blob');
    // const blobUrl = URL.createObjectURL(blob);
    //
    // // Abrir en nueva pestaña
    // window.open(blobUrl, '_blank');

    resolve(); // <-- Muy importante
  });
}


function getTipoTramiteLabel(code: string = ""): string {
  let folioTypes = [
    { value: 'All', label: 'Todas' },
    { value: 'A', label: 'Solicitud de arrendamiento' },
    { value: 'C', label: 'Cesión' },
    { value: 'P', label: 'Prórroga' },
    { value: 'S', label: 'Sucesión' }
  ];
  const match = folioTypes.find(f => f.value === code);
  return match ? match.label : code;
}
