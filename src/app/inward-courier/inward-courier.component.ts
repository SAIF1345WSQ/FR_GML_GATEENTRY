import { Component, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { CourierService } from '../services/Courier/courier.service';
import { WithDocService } from '../services/with-doc.service';



export interface CourierEntry {
  srNo?: string;
  docEntry?: number;
  date: string;
  from: string;
  to: string;
  qty: number;
  inTime: string;
  outTime: string;
  courierType: string;
  agencyName: string;
  docketNo: string;
  receiverName: string;
  department: string;
  securityPersonName: string;
  remarks: string;
  selectedModule?: string;
  materialDetails: string;
  approveBy: string;
  sendername: string;
  supplierCode: string;
  SupplierName: string;
  poNo: string;
  GatePassType: string;
  transactionType: string;
  SelectedAllItems?: any[];
}

@Component({
  selector: 'app-inward-courier',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatAutocompleteModule, MatFormFieldModule, MatInputModule
  ],
  templateUrl: './inward-courier.component.html',
  styleUrl: './inward-courier.component.css'
})
export class InwardCourierComponent {
  private CourierSer = inject(CourierService);
  private WithDocService = inject(WithDocService);

  courierTypeOptions = ['Document', 'Parcel', 'Cargo', 'Registered Post', 'Speed Post', 'Sample', 'Machine Part', 'Others'];
  Department: any[] = [];
  couriers: CourierEntry[] = [];
  CouierChallan: any[] = [];
  Filterchalaln: any[] = [];
  FilteredItemRows: any[] = [];
  warehouse: any[] = [];
  selectedItems: any[] = [];
  ViewArray: any[] = [];
  Item: any[] = [];
  withoutPoItems: any[] = [];
  Uom: any[] = [];
  fullList: any[] = [];
  Supplier: any[] = [];
  courier: CourierEntry = this.newEntry();
  isEdit = false;
  Update = false;
  searchText = '';
  searchTextModal = '';
  isExpanded = true;
  showChalanDropdown = false;
  showEmpDropdown = false;
  itemDropdownOpen = false;
  selectedModule = '';
  ChallanSrch = '';
  Type = '';
  showPartyDropdown = false;
  filteredItems: any[] = [];
  isItemSelected = false;
  itemSearch = '';
  showItemDropdown = false;
  newItem: any = this.getEmptyItem();
  transactionTypeOptions = ['With PO', 'Without PO'];
  ngOnInit() {
    this.courier.selectedModule = this.CourierSer.getModule();
    this.courier.GatePassType = this.courier.selectedModule === 'COURIER_IN' ? 'IN' : 'OUT';
    this.GetCourList();
  }
  BackToAddMode() {
    window.location.reload();
  }
  RefreshField(){


  }

  @HostListener('document:click', ['$event'])
  onOutsideClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const open = target.closest('[data-dd]')?.getAttribute('data-dd');
    if (open !== 'supplier') this.showEmpDropdown = false;
const openchallan = target.closest('[data-dd]')?.getAttribute('data-dd');
    if (openchallan !== 'challan') this.showChalanDropdown = false;


    if (!(event.target as HTMLElement).closest('.search-select')) {
      this.showItemDropdown = false;       // item dropdown
    }
    if (!(event.target as HTMLElement).closest('.item-cell')) {
      this.showItemDropdown = false;       // item dropdown
    }
  }
  GetCourList() {
    this.CourierSer.GetCourier(this.courier.selectedModule).subscribe(
      (data: any) => {
        this.CouierChallan = data.resultList;
        this.Filterchalaln = data.resultList;
        this.Department = data.departments;
        this.courier.srNo = data.courrier;
        this.warehouse = data.warehouse;
        this.Item = data.items;  
        this.Uom = data.uom;
        this.Supplier = data.supplier;
        this.fullList = data.supplier;
        this.filteredItems = this.Item.slice(0, 50);
      },
      (error: any) => {
        console.error('Error:', error);
        const msg =
          error?.error?.message ||
          (typeof error?.error === 'string' ? error.error : null) ||
          error?.message ||
          'Unknown error';

        alert('Error: ' + msg);
      }
    )
  }
  ViewGateIN(): void {
    this.WithDocService.ViewGateIn(this.courier.GatePassType).subscribe({
      next: (data: any) => {
        this.Update = true;
        this.ViewArray = data;
        this.ViewArray = this.ViewArray.filter((item: any) =>
          item.docType.includes('COURIER')
        );
      },
      error: (err) => {
        console.error('Gate In load failed', err);
        this.ViewArray = [];
      }
    });
  }
  EditEntry(docEntry: any) {
    this.CourierSer.GetCourierData(docEntry).subscribe({
      next: (data: any) => {
        this.Update = true;
        //this.poSuggestions = data.poSuggestion;
        this.courier = data.resultList_H[0];
        var finddep = this.Department.find((x: any) => x.name == this.courier.department);
        if (finddep) {
          this.courier.department = finddep.code;
        }
        if (this.courier.transactionType == 'Without PO') {
          this.withoutPoItems = data.resultList_R;
        }
        else {
          this.FilteredItemRows = data.resultList_R;
          this.FilteredItemRows.forEach((item: any) => {
            item.Selected = true;
          });
          (document.getElementById('PONo') as HTMLInputElement).value =
            this.courier.poNo || '';
        }

      },
      error: (err) => {
        console.error('Gate In load failed', err);
      }
    });
  }
  get filteredArray(): any[] {
    const list = this.ViewArray || [];
    const t = (this.searchTextModal || '').toLowerCase().trim();
    if (!t) return list;

    return list.filter(it =>
      (
        (it.gateEntrySeries ?? '') + ' ' +
        (it.docType ?? '') + ' ' +
        (it.docNum ?? '') + ' ' +
        (it.billDate ?? '') + ' ' +
        (it.challanNo ?? '') + ' ' +
        (it.cardCode ?? '') + ' ' +
        (it.cardName ?? '')
      ).toLowerCase().includes(t)
    );
  }
  // SEARCH
  filterEmp(value: string): void {
    const search = value.toLowerCase().trim();
    this.fullList = this.Supplier.filter(e =>
      (e?.cardCode ?? '').toString().toLowerCase().includes(search) ||
      (e?.cardName ?? '').toString().toLowerCase().includes(search)
    );
    this.showEmpDropdown = true;
  }
  // OPEN DROPDOWN
  openEmpDropdown(): void {
    this.fullList = [...this.Supplier];
    this.showEmpDropdown = true;
  }
  // SELECT EMPLOYEE
  selectEmployee(e: any): void {
    this.courier.supplierCode = e.cardCode;
    this.courier.SupplierName = e.cardName;
    this.showEmpDropdown = false;
  }


  newEntry(): CourierEntry {
    const now = new Date();
    return {
      date: now.toISOString().substring(0, 10),     // yyyy-MM-dd
      from: '',
      to: '',
      qty: 1,
      inTime: now.toTimeString().substring(0, 5),   // HH:mm
      outTime: '',
      courierType: '',
      agencyName: '',
      docketNo: '',
      receiverName: '',
      department: '',
      securityPersonName: '',
      remarks: '',
      materialDetails: '',
      approveBy: '',
      sendername: '',
      supplierCode: '',
      SupplierName: '',
      poNo: '',
      GatePassType: '',
      transactionType: 'With PO',
    };
  }
  saveCourier(): void {
    var fileterdep = this.Department.find((x: any) => x.code = this.courier.department);
    if (fileterdep) {
      this.courier.department = fileterdep.name;
    }
    if (this.courier.transactionType == 'Without PO') {
       this.withoutPoItems.forEach(element => {
        element.Selected = true;
      });
      this.courier.poNo = Number(this.courier.poNo) as any;
      this.courier.SelectedAllItems = this.withoutPoItems;
      
    }
    else {
      this.courier.SelectedAllItems = this.FilteredItemRows;
    }
    if (this.Update) {
      this.CourierSer.UpdateCourier(this.courier).subscribe(
        (data: any) => {
          alert("Update");
          window.location.reload();
        },
        (error: any) => {
          console.error('Error:', error);
          const msg =
            error?.error?.message ||
            (typeof error?.error === 'string' ? error.error : null) ||
            error?.message ||
            'Unknown error';

          alert('Error: ' + msg);
        }
      )
    }
    else {
      this.CourierSer.SaveCourier(this.courier).subscribe(
        (data: any) => {
          alert("Save")
          window.location.reload();
        },
        (error: any) => {
          console.error('Error:', error);
          const msg =
            error?.error?.message ||
            (typeof error?.error === 'string' ? error.error : null) ||
            error?.message ||
            'Unknown error';

          alert('Error: ' + msg);
        }
      )
    }

  }
  editCourier(c: CourierEntry): void {
    this.isEdit = true;
    var filterdep = this.Department.find((x: any) => x.name == c.department)
    if (filterdep) {
      c.department = filterdep.code;
    }
    c.date = c.date.substring(0, 10);
    this.courier = { ...c };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  deleteCourier(c: CourierEntry): void {
    const confirmDelete = confirm(
      `Are you sure you want to delete these Courier  ${c.srNo}?`
    );
    if (!confirmDelete) {
      return;
    }
    this.CourierSer.DeleteCour(c.docEntry).subscribe(
      (data: any) => {
        alert("Record Deleted")
        this.GetCourList();
      },
      (error: any) => {
        console.error('Error:', error);
        const msg =
          error?.error?.message ||
          (typeof error?.error === 'string' ? error.error : null) ||
          error?.message ||
          'Unknown error';
        alert('Error: ' + msg);
      }
    )
  }
  resetForm(): void {
    this.courier = this.newEntry();
    this.isEdit = false;
  }
  get filteredCouriers(): CourierEntry[] {
    const t = this.searchText.toLowerCase().trim();
    if (!t) return this.couriers;
    return this.couriers.filter(c =>
      (c.docketNo + c.agencyName + c.receiverName + c.from + c.to).toLowerCase().includes(t));
  }
  toggleExpand() {
    this.isExpanded = !this.isExpanded;
  }
  // SEARCH
  filterCour(value: string): void {
    this.ChallanSrch = value;
    this.courier.poNo = value;
    const search = value.toLowerCase().trim();
    this.Filterchalaln = this.CouierChallan.filter(e =>
      e.employeeCode.toLowerCase().includes(search) ||
      e.employeeName.toLowerCase().includes(search)
    );
    this.showChalanDropdown = true;
  }
  // OPEN DROPDOWN
  openCourDropdown(): void {
    this.Filterchalaln = [...this.CouierChallan];
    this.showChalanDropdown = true;
  }
  // SELECT Courier
  selectCourier(e: any): void {
    this.showChalanDropdown = false;
    this.courier.poNo = e.DocNum;
    this.courier.supplierCode = e.CardCode;
    this.courier.SupplierName = e.CardName;
    this.CourierSer.GetCourierItem(e.DocEntry, this.courier.selectedModule).subscribe(
      (data: any) => {
      this.FilteredItemRows = data.resultList;
        this.warehouse = data.warehouse;
        this.FilteredItemRows.forEach(item => {
          //item.PODate = this.convertDate(item.PODate);
          item.ReceivingQty = 0;
          if (this.courier.selectedModule == "COURIER_OUT") {
            item.Selected = true;
          }
        });
      }
    );
  }
  SelectItem(item: any): void {
    if (item) {
      if (this.selectedItems.length) {
        for (let i = 0; i < this.selectedItems.length; i++) {
          if (this.selectedItems[i].BaseDocEntry === item.BaseDocEntry && this.selectedItems[i].LineNumber === item.LineNumber) {
            this.selectedItems.splice(i, 1);
            return;
          }
        }
      }
      this.selectedItems.push({
        PONumber: item.PONumber,
        BaseDocEntry: item.BaseDocEntry,
        LineNumber: item.LineNumber,
        PODate: item.PODate,
        ItemCode: item.ItemCode,
        ItemName: item.ItemName,
        ItmfrgName: item.ItmfrgName,
        Wharehouse: item.Wharehouse,
        Quantity: item.Quantity,
        POBlanceQty: item.POBlanceQty,
        UomCode: item.UomCode,
        ReceivingQty: item.ReceivingQty,
        Selected: true,
        LineID: item.LineNumber
      });
    }
  }
  // ---------- Item search dropdown ----------


filterCourItem(value: any): void {
  // value string (typing) bhi ho sakta hai, ya object (select karne par)
  const search = (typeof value === 'string' ? value : value?.itemCode ?? '')
    .toString()
    .toLowerCase();

  this.newItem.ItemCode = typeof value === 'string' ? value : value?.itemCode;

  this.filteredItems = this.Item.filter(e =>
    (e.itemCode ?? '').toString().toLowerCase().includes(search) ||
    (e.itemName ?? '').toString().toLowerCase().includes(search)
  );

  this.showItemDropdown = true;
}
  // OPEN DROPDOWN
  openDropdownItem(): void {
    this.filteredItems = [...this.Item];
    this.showItemDropdown = true;
  }
  // SELECT Courier
  selectCourierItem(it: any): void {
    this.newItem.ItemCode = it.itemCode;
    this.newItem.ItemName = it.itemName;
    this.itemSearch = `${it.itemCode} - ${it.itemName}`;
    this.showItemDropdown = false;
  }
 

 
  getEmptyItem() {
    return {
      ItemCode: '',
      ItemName: '',
      UOM: '',
      Warehouse: '',
      Quantity: null,
      Remarks: ''
    };
  }
  resetNewItem() {
    this.newItem = this.getEmptyItem();
    this.isItemSelected = false;
    this.filteredItems = this.Item.slice(0, 50);
  }
  // ---------- Add / Edit / Update / Cancel / Delete ----------
  addItem() {
    if (!this.isValid(this.newItem, true)) return;
    this.withoutPoItems.push({ ...this.newItem, isEditing: false });
    this.resetNewItem();
  }

  editItem(item: any) {
    const { backup, ...copy } = item;   // snapshot for Cancel
    item.backup = copy;
    item.isEditing = true;
  }

  updateItem(item: any) {
    if (!this.isValid(item)) return;
    item.isEditing = false;
    delete item.backup;
  }

  cancelEdit(item: any) {
    Object.assign(item, item.backup);
    item.isEditing = false;
    delete item.backup;
  }
  deleteItem(index: number) {
    if (confirm('Delete this item?')) {
      this.withoutPoItems.splice(index, 1);
    }
  }
  // ---------- Validation ----------
  private isValid(item: any, isNewRow: boolean = false): boolean {
    // if (isNewRow && !this.isItemSelected) {
    //   alert('Please select an item from the list.');
    //   return false;
    // }
    // if (!item.ItemCode?.toString().trim() ||
    //     !item.ItemName?.toString().trim() ||
    //     !item.UOM ||
    //     !item.Warehouse ||
    //     !item.Quantity || item.Quantity <= 0) {
    //   alert('Item Code, Item Name, UOM, Warehouse and a valid Qty are required.');
    //   return false;
    // }
    return true;
  }
}
