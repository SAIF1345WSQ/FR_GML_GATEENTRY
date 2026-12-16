import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../services/Employee/employee.service';
import { windowTime } from 'rxjs';

interface Employee {
  id: number;
  employeeCode?: string;
  employeeName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  department: number;
  designation: string;
  unitName: string;
  companyName: string;
}
@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.css'
})
export class EmployeeComponent {

  searchText = '';
  showForm = false;
  isEdit = false;
  Department: any[] = [];
  User: any[] = [];
  filteredEmployees: any[] = [];
  private allEmployees: any[] = []; 
  employee: Employee = this.getEmptyEmployee();

// ---- pagination + sorting state ----
currentPage = 1;
pageSize = 10;
pageSizeOptions = [5, 10, 25, 50];
sortColumn = '';
sortDirection: 'asc' | 'desc' = 'asc';
pagedEmployees: any[] = [];



  private EmployeeService = inject(EmployeeService);
  ngOnInit() {
    //this.loadSuppliers();
    this.GetEmployee();
  }
  GetEmployee() {
    this.EmployeeService.GetEmployee().subscribe({
      next: (data: any) => {
        this.employee.employeeCode = data.employeeCode;
        this.Department = data.departments;
        this.User = data.user;
        this.allEmployees = data.employe;
        this.filteredEmployees = data.employe;
        this.filteredEmployees.forEach(x => {
          x.employeeName = `${x.firstName} ${x.middleName} ${x.lastName}`;
          const finddep = this.Department.find(d => d.code === x.department);
          x.department = finddep ? finddep.name : '';
        });
        this.applySort(); 
      },
      error: (error: any) => {
        console.error('Error fetching employees:', error);
      }
    });
  }
  getEmptyEmployee(): Employee {
    return {
      id: 0,
      //employeeCode: '',
      employeeName: '',
      firstName: '',
      middleName: '',
      lastName: '',
      department: 0,
      designation: '',
      unitName: '',
      companyName: ''
    };
  }
applyFilter() {
  const text = this.searchText.trim().toLowerCase();
   this.currentPage = 1;
  this.applySort();
  if (!text) {
    this.filteredEmployees = this.allEmployees;
    return;
  }

  this.filteredEmployees = this.allEmployees.filter(emp =>
    emp.employeeCode?.toString().toLowerCase().includes(text) ||
    emp.employeeName?.toLowerCase().includes(text) ||
    emp.department?.toLowerCase().includes(text) ||
    emp.designation?.toLowerCase().includes(text) ||
    emp.unitName?.toLowerCase().includes(text) ||
    emp.companyName?.toLowerCase().includes(text)
  );
}
  openAddForm() {
    //this.employee = this.getEmptyEmployee();
    this.isEdit = false;
    this.showForm = true;
  }

  openEditForm(emp: Employee) {
   var filter = this.Department.find(x=>x.name == emp.department);
   if(filter){
      emp.department = filter.code;
   }
    emp.unitName = "1" ;
    this.employee = { ...emp };
    this.isEdit = true;
    this.showForm = true;
  }

  saveEmployee() {

    if (
      !this.employee.department
    ) {
      alert('Please fill all required fields');
      return;
    }
    if (this.isEdit) {
      this.EmployeeService.UpdateEmployee(this.employee).subscribe(
        (data: any) => {
          alert('Update successfully.');
         window.location.reload();
        },
        (error: any) => {
          console.error('Error saving Gate In:', error);
          const msg =
            error?.error?.message ||
            (typeof error?.error === 'string' ? error.error : null) ||
            error?.message ||
            'Unknown error';

          alert('Error saving Gate In: ' + msg);
        }
      )
      
    } else {
      this.EmployeeService.SaveEmployee(this.employee).subscribe(
        (data: any) => {
          alert('saved successfully.');
         window.location.reload();
        },
        (error: any) => {
          console.error('Error saving Gate In:', error);
          const msg =
            error?.error?.message ||
            (typeof error?.error === 'string' ? error.error : null) ||
            error?.message ||
            'Unknown error';

          alert('Error saving Gate In: ' + msg);
        }
      )
    }

    // this.closeForm();
  }

  deleteEmployee(id: number) {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.filteredEmployees = this.filteredEmployees.filter(emp => emp.id !== id);
    }
  }

  closeForm() {
    this.showForm = false;
    this.employee = this.getEmptyEmployee();
  }
  cleanName(name: string): string {
  if (!name) return '';
  return name
    .split(/\s+/)
    .filter(p => p && p.toLowerCase() !== 'null' && p.toLowerCase() !== 'undefined')
    .join(' ');
}

// "Manish Kumar" -> "MK"
getInitials(name: string): string {
  const parts = this.cleanName(name).split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
// ---- pagination + sorting state ----
get totalPages(): number {
  return Math.ceil(this.filteredEmployees.length / this.pageSize);
}
get startIndex(): number {
  return (this.currentPage - 1) * this.pageSize;
}
get endIndex(): number {
  return Math.min(this.startIndex + this.pageSize, this.filteredEmployees.length);
}
get visiblePages(): number[] {
  const total = this.totalPages;
  const windowSize = 5;
  let start = Math.max(1, this.currentPage - Math.floor(windowSize / 2));
  let end = Math.min(total, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);
  const pages: number[] = [];
  for (let p = start; p <= end; p++) pages.push(p);
  return pages;
}

sortBy(column: string): void {
  if (this.sortColumn === column) {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    this.sortColumn = column;
    this.sortDirection = 'asc';
  }
  this.currentPage = 1;
  this.applySort();
}

getSortClass(column: string): string {
  return this.sortColumn === column ? this.sortDirection : '';
}

applySort(): void {
  if (this.sortColumn) {
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    this.filteredEmployees = [...this.filteredEmployees].sort((a: any, b: any) => {
      const x = (a[this.sortColumn] ?? '').toString().toLowerCase();
      const y = (b[this.sortColumn] ?? '').toString().toLowerCase();
      return x.localeCompare(y, undefined, { numeric: true }) * dir;
    });
  }
  this.updatePagedData();
}

updatePagedData(): void {
  this.pagedEmployees = this.filteredEmployees.slice(
    this.startIndex,
    this.startIndex + this.pageSize
  );
}

goToPage(page: number): void {
  if (page < 1 || page > this.totalPages || page === this.currentPage) return;
  this.currentPage = page;
  this.updatePagedData();
}

onPageSizeChange(): void {
  this.pageSize = +this.pageSize;
  this.currentPage = 1;
  this.updatePagedData();
}
}
