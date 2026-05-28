import { Component, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import DatalabelsPlugin from 'chartjs-plugin-datalabels';
import { NotificationService } from '../../services/tools/notification-service';
import { AdministradoresService } from '../../services/administradores-service';

@Component({
  selector: 'app-graficas-screen',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './graficas-screen.html',
  styleUrl: './graficas-screen.scss',
})
export class GraficasScreen implements OnInit {
  //Agregar chart-plugin-datalabels
  //Variables
  public total_user: any = {};

  //Histograma
  lineChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Registro de usuarios',
        backgroundColor: [
          '#1E40AF',
          '#065F46',
          '#6D28D9'
        ]
      }
    ]
  }
  lineChartOption = {
    responsive:false
  }
  lineChartPlugins = [ DatalabelsPlugin ];

  //Barras
  barChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Eventos Académicos',
        backgroundColor: [
          '#3B82F6',
          '#15803D',
          '#7C3AED'
        ]
      }
    ]
  }
  barChartOption:any = {
    responsive:false,
    plugins: {
      datalabels: {
        color: '#000000',
      }
    }
  }
  barChartPlugins = [ DatalabelsPlugin ];

  //Circular
  pieChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Registro de usuarios',
        backgroundColor: [
          '#0369A1',
          '#047857',
          '#BE185D'
        ]
      }
    ]
  }
  pieChartOption:any = {
    responsive:false,
    plugins: {
      datalabels: {
        color: '#000000',
      }
    }
  }
  pieChartPlugins = [ DatalabelsPlugin ];

  // Doughnut
  doughnutChartData = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data:[0, 0, 0],
        label: 'Registro de usuarios',
        backgroundColor: [
          '#0891B2',
          '#0D9488',
          '#DB2777'
        ]
      }
    ]
  }
  doughnutChartOption = {
    responsive:false,
    plugins: {
      datalabels: {
        color: '#000000',
      }
    }
  }
  doughnutChartPlugins = [ DatalabelsPlugin ];

  constructor(
    private notificationService: NotificationService,
    private administradoresService: AdministradoresService
  ) { }

  ngOnInit() {
    this.obtenerTotalUsers();
  }

  public obtenerTotalUsers(){
    this.administradoresService.getTotalUsuarios().subscribe({
      next: (response) => {
        this.total_user = response;
        console.log("Total de usuarios:", this.total_user);
        this.notificationService.success('Total de usuarios obtenido correctamente');

        let admins = this.total_user['total_admins'] || 0;
        let maestros = this.total_user['total_maestros'] || 0;
        let alumnos = this.total_user['total_alumnos'] || 0;

        this.lineChartData = {
          ...this.lineChartData,
          datasets: [{
            ...this.lineChartData.datasets[0],
            data: [admins, maestros, alumnos]
          }]
        };

        this.barChartData = {
          ...this.barChartData,
          datasets: [{
            ...this.barChartData.datasets[0],
            data: [admins, maestros, alumnos]
          }]
        };

        this.pieChartData = {
          ...this.pieChartData,
          datasets: [{
            ...this.pieChartData.datasets[0],
            data: [admins, maestros, alumnos]
          }]
        };

        this.doughnutChartData = {
          ...this.doughnutChartData,
          datasets: [{
            ...this.doughnutChartData.datasets[0],
            data: [admins, maestros, alumnos]
          }]
        };
      },
      error: (error) => {
        this.notificationService.error('Error al obtener el total de usuarios');
      }
    });
  }
}
