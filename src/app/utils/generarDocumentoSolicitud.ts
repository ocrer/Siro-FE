import jsPDF from 'jspdf';
import 'jspdf-autotable';
import {FechaService} from "../services/fecha.service";
import {Department, Municipality} from "../models/departments";
export async function generarDocumentoSolicitud(fechaService: FechaService, solicitudEnfocada: any,
                                                solicitantsBucket: any, municipalities: Municipality[],
                                                departments: Department[], direccionInmueble: any,
                                                folioTipoTramite: any, details: any): Promise<void> {

  return new Promise((resolve) => {
    // Crear un nuevo documento PDF
    const doc = new jsPDF();
    let finalY = 40;
    // Encabezado
    doc.setFontSize(12);
    doc.text(`Formulario de solicitud: ${solicitudEnfocada.id}` , 10, 20);
    doc.text(`Creada el: ${fechaService.getFechaHoraNum(solicitudEnfocada.created_at)}` , 10, 25);
    doc.text(`Correlativo del expediente: ${solicitudEnfocada?.cuenta != null ? solicitudEnfocada?.cuenta?.correlativo : 'N/A'}` , 10, 30);

    // Datos del Formulario
    doc.setFontSize(12);
    if(solicitantsBucket.length > 0){
      solicitantsBucket.forEach((solicitant, index) => {
        finalY += 5;
        doc.text(`${getTipoSolicitante(solicitant.solicitant_type)}`, 10, finalY);
        let datosBody = [];
        // @ts-ignore
        datosBody.push(['Nombre', `${solicitant.first_name} ${solicitant.last_name}`]);
        if(solicitant.dpi !== null){
          // @ts-ignore
          datosBody.push(['DPI', `${solicitant.dpi}`]);
        }

        if(solicitant.passport !== null){
          // @ts-ignore
          datosBody.push(['Pasaporte', `${solicitant.passport}`]);
        }
        // @ts-ignore
        datosBody.push(['Correo electrónico', `${solicitant.email}`], ['NIT', `${solicitant.nit}`],
          ['No. teléfono', `${solicitant.telephone}`], ['País de nacimiento', `${solicitant.birth_country}`],
          ['Nacionalidad', `${solicitant.nationality}`]);

        if(solicitant.address){
          // @ts-ignore
          datosBody.push(['Zona',
            `${solicitant.address.zone} de ${getMunicipalityName(solicitant.address.residence_municipality, municipalities)}, ${getDepartmentName(solicitant.address.department_residence, departments)}`],
            ['Avenida/calle', `${solicitant.address.avenue}`], ['No. de Apto/Casa', `${solicitant.address.no_apto}`],
            ['Finca/Parcela', `${solicitant.address.finca}`]);
        }

        finalY += 5;
        //@ts-ignore
        const autoTableResult = doc.autoTable({
          startY: finalY,
          head: [],
          body: datosBody,
          didDrawCell: function (data) {
            if (data.row.index === datosBody.length - 1 && data.column.index === 1) {
              finalY = data.cell.y + data.cell.height;
            }
          }
        });
      });
    }
    doc.text(`Información del inmueble`, 10, finalY + 10);
    finalY += 10;
    // tabla de informacion del inmueble
    let datosBodyInmueble = [];

    //@ts-ignore
    datosBodyInmueble.push(['Zona', `${direccionInmueble[0]?.zone || 'Información no disponible'} de ${getMunicipalityName(direccionInmueble[0]?.residence_municipality, municipalities) || 'Información no disponible'} ${getDepartmentName(direccionInmueble[0]?.department_residence, departments) || 'Información no disponible'}`],
      ['Avenida/calle', `${direccionInmueble[0]?.avenue || 'Información no disponible'} ${ direccionInmueble[0]?.colonia || 'Información no disponible'}`],
      ['No. de Apto/Casa', `${direccionInmueble[0]?.no_apto || 'Información no disponible'}`], ['Finca/Parcela', `${direccionInmueble[0]?.finca || 'Información no disponible'}`]);

    const autoTableInmueble = doc.autoTable({
      startY: finalY + 5,
      head: [],
      body: datosBodyInmueble,
      didDrawCell: function (data) {
        if (data.row.index === datosBodyInmueble.length - 1 && data.column.index === 1) {
          finalY = data.cell.y + data.cell.height;
        }
      }
    });

    if(folioTipoTramite?.tipo_tramite === 'C'){
      finalY += 10
      // tabla de cesion del inmueble
      doc.text(`Detalles de Cesión`, 10, finalY);

      details.forEach((detalle, index) => {
        let detalleTableCesion = [];
        //@ts-ignore
        detalleTableCesion.push(['Escritura Pública No', `${detalle.escritura_publica_no}`],
          ['Colegiado No', `${detalle.colegiado_no}`], ['Notario', `${detalle.notario}`], ['Fecha', `${detalle.fecha}`],
          ['Derechos Otorgados', `${detalle.derechos_otorgados}`], ['Contrato que vence el', `${detalle.contrato_vencimiento}`],
          ['Exp. Anterior No', `${detalle.exp_anterior_no}`],
          ['Arrendamiento', `${detalle.arrendamiento_compraventa ? 'Con mejoras' : 'Sin mejoras'}`],
          ['Dirección del Inmueble', `${detalle.direccion}`], ['No. de Apto/Casa', `${detalle.no_apto}`],
          ['Zona', `${detalle.zona}`], ['Colonia', `${detalle.colonia}`],
          ['Municipio', `${getMunicipalityName(detalle.municipio, municipalities)}`],
          ['Departamento', `${getDepartmentName(detalle.departamento, departments)}`],
          ['Finca/Parcela', `${detalle.finca_parcela}`], ['Área Total', `${detalle.area_total} m²`]);

        const autoTableCesion = doc.autoTable({
          startY: finalY + 5,
          head: [],
          body: detalleTableCesion,
          didDrawCell: function (data) {
            if (data.row.index === detalleTableCesion.length - 1 && data.column.index === 1) {
              finalY = data.cell.y + data.cell.height;
            }
          }
        });

      });
    }

    doc.save(`solicitud-${solicitudEnfocada.id}.pdf`);

    // Generar el blob del PDF y abrir en una nueva pestaña
    // const blob = doc.output('blob');
    // const blobUrl = URL.createObjectURL(blob);
    //
    // // Abrir en nueva pestaña
    // window.open(blobUrl, '_blank');

      resolve(); // <-- Muy importante
  });
}

function getTipoSolicitante(type: number): string {
  const types = {
    1: 'Solicitante',
    2: 'Fiador',
    3: 'Solicitante adicional'
  };
  return types[type] || 'Desconocido';
}

function getMunicipalityName(id: number, municipalities: any): string {
  const municipality = municipalities.find(mun => mun.id === id);
  return municipality ? municipality.nombre_municipio : '';
}

function getDepartmentName(id: number, departments: any): string {
  const department = departments.find(dep => dep.id === id);
  return department ? department.departamento_name : '';
}
