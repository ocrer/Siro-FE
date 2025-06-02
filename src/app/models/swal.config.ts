import Swal from "sweetalert2";


export const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 5000,
    timerProgressBar: true,
    icon: 'success',
    didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
    }
});

export const ModalConfirmar = Swal.mixin({
    buttonsStyling: false,
    reverseButtons: true,
    showCancelButton: true,
    confirmButtonText: '<i class="fa-solid fa-circle-check"></i>Confirmar',
    cancelButtonText: '<i class="fa-solid fa-ban"></i>Cancelar',
    denyButtonText: '<i class="fa-solid fa-ban"></i>Rechazar',
    customClass: {
        confirmButton: 'btn btn-primary mb-2',
        cancelButton: 'btn btn-secondary me-2 mb-2',
        denyButton: 'btn btn-danger mb-2'
    }
})

export const ModalEliminar = Swal.mixin({
    buttonsStyling: false,
    reverseButtons: true,
    showCancelButton: true,
    confirmButtonText: '<i class="fa-solid fa-trash"></i>Eliminar',
    cancelButtonText: '<i class="fa-solid fa-ban"></i>Cancelar',
    customClass: {
        confirmButton: 'btn btn-danger',
        cancelButton: 'btn btn-secondary me-2',
    }
})

export const ModalSimple = Swal.mixin({
    buttonsStyling: false,
    reverseButtons: true,
    showCancelButton: false,
    confirmButtonText: '<i class="fa-solid fa-circle-check"></i>Aceptar',
    customClass: {
        confirmButton: 'btn btn-primary'
    }
})