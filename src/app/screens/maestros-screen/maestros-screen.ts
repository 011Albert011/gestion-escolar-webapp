import { Component, OnInit, viewChild, effect } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { DatosMaestro } from '../../interfaces/usuarios-interfaces';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { AuthServices } from '../../services/auth-services';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-maestros-screen',
  standalone: true,
  imports: [
    ...SHARED_IMPORTS,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule
  ],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  public name_user: string = '';
  public rol: string = '';
  public lista_maestros: any[] = [];

  public displayedColumns: string[] = [
    'id_trabajador',
    'nombre',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'sede',
    'sueldo',
    'editar',
    'eliminar'
  ];

  dataSource = new MatTableDataSource<DatosMaestro>([]);

  // Se utilizan Signals para el sort y paginator porque el *ngIf del HTML hace que no existan en el momento del constructor
  // Las Signals permiten reaccionar automáticamente cuando ya existen
  private sortSignal = viewChild(MatSort);
  private paginatorSignal = viewChild(MatPaginator);

  constructor(
    private authService: AuthServices,
    private maestrosService: MaestrosService,
    private notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog
  ) {
    // El 'effect' se ejecuta de forma automática en cuanto las Signals de arriba
    // cambian de 'undefined' a tener el componente real (cuando el *ngIf pasa a true)
    effect(() => {
      const sort = this.sortSignal();
      const paginator = this.paginatorSignal();

      if (sort) {
        this.dataSource.sort = sort;
      }
      if (paginator) {
        this.dataSource.paginator = paginator;
      }
    });
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserGroup();
    this.obtenerMaestros();
  }

  public obtenerMaestros(): void {
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response) => {
        this.lista_maestros = response;

        if (this.lista_maestros.length > 0) {
          this.lista_maestros.forEach((usuario) => {
            usuario.first_name = usuario.user.first_name;
            usuario.last_name = usuario.user.last_name;
            usuario.email = usuario.user.email;

            // Solución al problema del ordenamiento: Creamos la propiedad exacta
            // que coincide con el matColumnDef="nombre"
            usuario.nombre = `${usuario.first_name} ${usuario.last_name}`;
          });
        }

        // Solo actualizamos los datos internos. No creamos un "new MatTableDataSource"
        // para no romper las conexiones de ordenamiento y paginación reactiva del constructor
        this.dataSource.data = this.lista_maestros as DatosMaestro[];
      },
      error: () => {
        this.notificationService.error('No se pudo obtener la lista de maestros');
      }
    });
  }

  public aplicarFiltro(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;

    // MatTableDataSource necesita el filtro en minúsculas y sin espacios extras
    this.dataSource.filter = filterValue.trim().toLowerCase();

    // Si tienes el paginador activo, es buena práctica regresarlo a la primera página para que el usuario vea los resultados desde el inicio.
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public goEditar(id: number) {
    this.router.navigate(['/registro-usuarios', 'maestro', id]);
  }

  public delete(id: number) {
    //Se obtiene el id del usuario en sesión, es decir, quien intenta eliminar al maestro
    const idUserSession = Number(this.authService.getUserId());

    //Pero el paramentro id (de la funcion) es el id del maestro que se desea eliminar
    //Administrador puede eliminar a cualquier maestro, pero un maestro solo puede eliminar su propia cuenta
    if(this.rol === "administrador" || (this.rol === "maestro" && idUserSession === id)){
      //Si es maestro o administrador, se procede a eliminar al maestro usando el servicio de maestros
      const dialogRef = this.dialog.open(EliminarUserModal, {
        data:{id: id, rol: 'maestro'},
        height: '288px',
        width: '328px'
      });

      //Despues de cerrar el modal, se actualiza la lista de maestros para reflejar los cambios
      dialogRef.afterClosed().subscribe(result => {
        if(result.isDelete){
          this.obtenerMaestros();
        } else{
          this.notificationService.error("No se eliminó el maestro");
        }
      });
    } else{
      //Si no cumple la condición, se muestra un mensaje de error
      this.notificationService.error("No tienes permisos para eliminar a este maestro");
    }
  }
}
