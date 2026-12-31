import { Component, OnInit, ChangeDetectionStrategy } from "@angular/core";
import { Location } from "../services/location";
import { ConfigurationService } from "../services/configuration.service";
import { Configuration } from "../services/configuration";
import { LocalStorageService } from "../services/localstorage.service";
import { ThemeService } from "../services/theme.service";

@Component({
  standalone: false,
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  public locations: Location[];
  public codeword: string;
  public theme: string;

  constructor(private configurationService: ConfigurationService,
              private localStorage: LocalStorageService,
              private themeService: ThemeService) {
  }

  ngOnInit() {
    this.configurationService.fetchConfiguration().subscribe(configuration => this.extractLocations(configuration));
    this.codeword = this.localStorage.getCodeword();
    this.theme = this.localStorage.getThemePreference();
  }

  private extractLocations(configuration: Configuration): void {
    let activeLocations: string = this.localStorage.getActiveLocations();
    let fetchedLocations: Location[] = configuration.locations;
    for (let location of fetchedLocations) {
      location.enabled = activeLocations.indexOf(location.location) >= 0;
    }
    this.locations = fetchedLocations;
  }

  onCodewordChanged(event) {
    this.localStorage.setCodeword(this.codeword);
  }

  onThemeChanged(theme: string): void {
    this.theme = theme;
    this.localStorage.setThemePreference(theme);
    this.themeService.apply(theme);
  }

  onLocationChanged(locationId: string): void {
    let activeLocations: string = "";
    for (let location of this.locations) {
      if (location.location == locationId) {
        location.enabled = !location.enabled;
      }
      if (location.enabled) {
        activeLocations += location.location + ",";
      }
    }
    this.localStorage.setActiveLocations(activeLocations);
  }

}
