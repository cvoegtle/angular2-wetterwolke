import { Component, Input, OnChanges, OnInit, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Diagram } from "../services/diagram";

@Component({
  standalone: false,
  selector: 'app-diagram-viewer',
  templateUrl: './diagram-viewer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./diagram-viewer.component.css']
})
export class DiagramViewerComponent implements OnInit, OnChanges {
  @Input() diagrams: Diagram[];
  @Input() image: number;
  public index: number;
  private time:Date = new Date();

  constructor(private sanitizer: DomSanitizer) { }

  ngOnInit() {
  }

  makeUnique(url:string):SafeResourceUrl {
    const uniqueUrl = url+"&unique=" + this.time.getTime();
    return this.sanitizer.bypassSecurityTrustResourceUrl(uniqueUrl);
  }

  ngOnChanges(changes: SimpleChanges) {
    for (let propName in changes) {
      if (propName == 'image') {
        window.setTimeout(this.setIndex, 100, this, this.image);
      }
    }
  }

  setIndex(viewer: DiagramViewerComponent, image: number) {
    if (!image) {
      image = 0;
    }
    viewer.index = image;
  }

}
