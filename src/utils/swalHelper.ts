import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import "sweetalert2/dist/sweetalert2.min.css";

const MySwal = withReactContent(Swal);

/**
 * Custom SweetAlert2 configuration that matches the Tubaba E-Office Neumorphism template.
 * Full Neumorphism implementation using design tokens from globals.css.
 */
export const swalCustomStyles = {
    popup: "!rounded-[32px] !shadow-neumorph !border-none !bg-surface !p-10",
    header: "flex flex-col items-center",
    title: "!text-xl !font-black !italic !uppercase !tracking-tighter !text-text-primary !mb-2 !mt-4 !bg-transparent",
    htmlContainer: "!text-[11px] !font-bold !text-text-muted !uppercase !tracking-wider !italic !mb-8 !mt-1 !opacity-60",
    confirmButton: "px-10 py-3.5 !rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] bg-danger-base text-white shadow-neumorph hover:bg-danger-hover hover:scale-105 active:scale-95 active:shadow-neumorph-inset transition-all outline-none border-none mx-3",
    cancelButton: "px-10 py-3.5 !rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] bg-surface text-text-secondary shadow-neumorph hover:bg-surface-secondary hover:scale-105 active:scale-95 active:shadow-neumorph-inset transition-all outline-none border-none mx-3",
    actions: "!mt-2 !gap-0 !mb-2 !bg-transparent",
    icon: "!border-none !shadow-neumorph-inset !rounded-full !p-4 !scale-90 !mb-2 !mt-0 !bg-surface-secondary/30"
};

/**
 * Standard confirmation dialog for deletion actions.
 * @param title The title of the alert
 * @param text The description/warning text
 * @returns Promise with Swal result
 */
export const confirmDelete = async (title: string = "Hapus Data?", text: string = "Data yang dihapus tidak dapat dikembalikan!") => {
    return MySwal.fire({
        title,
        text,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Ya, Hapus!",
        cancelButtonText: "Batal",
        buttonsStyling: false,
        customClass: swalCustomStyles,
        background: "transparent", 
        padding: "0", // Padding is handled via customClass.popup for better neumorphic control
        heightAuto: false,
        backdrop: "rgba(0,0,0,0.1)", // Light backdrop to maintain focus on the neumorphic popup
    });
};

export default MySwal;
