import { Component, Inject, OnInit } from '@angular/core';
import { AdministradoresService } from '../../services/administradores-service';
import { MaestrosService } from '../../services/maestros-service';
import { AlumnosService } from '../../services/alumnos-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-eliminar-user-modal',
  imports: [],
  templateUrl: './eliminar-user-modal.html',
  styleUrl: './eliminar-user-modal.scss',
})
export class EliminarUserModal implements OnInit{
  public rol: string = "";

  constructor(
    private administradoresService: AdministradoresService,
    private maestrosService: MaestrosService,
    private alumnosService: AlumnosService,
    private notificationService: NotificationService,
    private dialogRef: MatDialogRef<EliminarUserModal>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
    this.rol = this.data.rol;
  }

  public cerrar_modal(){
    this.dialogRef.close({isDelete: false});
  }

  public eliminarUser(){
    if(this.rol === "administrador"){
      //Logica para eliminar un administrador usando PATCH
      this.administradoresService.desactivarAdmin(this.data).subscribe({
        next: (response) => {
          console.log("Administrador eliminado:", response);
          this.notificationService.success("Administrador eliminado exitosamente");
          this.dialogRef.close({isDelete: true});
        },
        error: (error) => {
          console.error("Error al eliminar el administrador:", error);
          this.notificationService.error("Error al eliminar el administrador");
        }
      });

    } else if(this.rol === "maestro"){
      //Logica para eliminar un maestro usando DELETE
      this.maestrosService.eliminarMaestro(this.data.id).subscribe({
        next: (response) => {
          console.log("Maestro eliminado:", response);
          this.notificationService.success("Maestro eliminado exitosamente");
          this.dialogRef.close({isDelete: true});
        },
        error: (error) => {
          console.error("Error al eliminar el maestro:", error);
          this.notificationService.error("Error al eliminar el maestro");
        }
      });

    } else if(this.rol === "alumno"){
      //Logica para eliminar un alumno usando DELETE
      this.alumnosService.eliminarAlumno(this.data.id).subscribe({
        next: (response) => {
          console.log("Alumno eliminado:", response);
          this.notificationService.success("Alumno eliminado exitosamente");
          this.dialogRef.close({isDelete: true});
        },
        error: (error) => {
          console.error("Error al eliminar el alumno:", error);
          this.notificationService.error("Error al eliminar el alumno");
        }
      });
    }
  }
}
