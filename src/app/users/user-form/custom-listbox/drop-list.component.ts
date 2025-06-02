import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import { ChangeDetectorRef, Component, EventEmitter, Input, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-drop-list',
  templateUrl: './drop-list.component.html',
  styleUrls: ['./drop-list.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropListComponent),
      multi: true
    }
  ]
})
export class DropListComponent implements ControlValueAccessor {
  @Input() source: any[] = [];
  @Input() destination: any[] = [];
  @Output() destinationChange = new EventEmitter<any[]>();

  selectedSourceItem: any = null;
  selectedDestinationItem: any = null;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private cdr: ChangeDetectorRef) {}

  writeValue(obj: any): void {
    if (obj && this.destination !== obj) {  // Added check to prevent feedback loop
      this.destination = obj;
      this.cdr.markForCheck();  // Use markForCheck to manage change detection more efficiently
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  drop(event: CdkDragDrop<string[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }
    this.updateDestination();
  }

  private updateDestination(): void {
    // this.onChange(this.destination);  // Ensure onChange is called to update the form model
    // this.destinationChange.emit(this.destination);  // Emit the change for parent components

    this.onChange([...this.destination]);
    this.destinationChange.emit([...this.destination]);
  }

  selectSourceItem(item: any): void {
    this.selectedSourceItem = item;
  }

  selectDestinationItem(item: any): void {
    this.selectedDestinationItem = item;
  }

  // moveSelectedToDestination(): void {
  //   const index = this.source.indexOf(this.selectedSourceItem);
  //   if (index !== -1) {
  //     this.source.splice(index, 1);
  //     this.destination.push(this.selectedSourceItem);
  //     this.selectedSourceItem = null;
  //     this.updateDestination();
  //   }
  // }

  // moveSelectedToSource(): void {
  //   const index = this.destination.indexOf(this.selectedDestinationItem);
  //   if (index !== -1) {
  //     this.destination.splice(index, 1);
  //     this.source.push(this.selectedDestinationItem);
  //     this.selectedDestinationItem = null;
  //     this.updateDestination();
  //   }
  // }

  moveSelectedToDestination(): void {
    if (this.selectedSourceItem && this.source.includes(this.selectedSourceItem)) {
      // Remove the selected item from the source array
      this.source = this.source.filter(item => item !== this.selectedSourceItem);
  
      // Add the selected item to the destination array
      this.destination = [...this.destination, this.selectedSourceItem];
  
      // Clear the selection
      this.selectedSourceItem = null;
  
      // Update the destination
      this.updateDestination();
    }
  }

  moveSelectedToSource(): void {
    if (this.selectedDestinationItem && this.destination.includes(this.selectedDestinationItem)) {
      // Remove the selected item from the destination array
      this.destination = this.destination.filter(item => item !== this.selectedDestinationItem);
  
      // Add the selected item back to the source array
      this.source = [...this.source, this.selectedDestinationItem];
  
      // Clear the selection
      this.selectedDestinationItem = null;
  
      // Update the destination
      this.updateDestination();
    }
  }
  
  

  moveUp(): void {
    const index = this.destination.indexOf(this.selectedDestinationItem);
    if (index > 0) {
      moveItemInArray(this.destination, index, index - 1);
      this.updateDestination();
    }
  }

  moveDown(): void {
    const index = this.destination.indexOf(this.selectedDestinationItem);
    if (index < this.destination.length - 1) {
      moveItemInArray(this.destination, index, index + 1);
      this.updateDestination();
    }
  }
}
