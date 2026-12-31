import { Injectable } from "@angular/core";

@Injectable()
export class LocalStorageService {
  private activeLocations: string = "activeLocations";
  private codeword: string = "codeword";
  private themePreference: string = "themePreference";

  constructor() {
  }

  public getActiveLocations(): string {
    let activeLocations = localStorage.getItem(this.activeLocations);
    if (activeLocations == null || activeLocations == "") {
      activeLocations = "tegelweg8,herzo,ochsengasse,shenzhen";
    }
    return activeLocations;
  }

  public setActiveLocations(activeLocations: string): void {
    localStorage.setItem(this.activeLocations, activeLocations);
  }

  public  getCodeword(): string {
    return localStorage.getItem(this.codeword);
  }

  public setCodeword(newWord: string) {
    localStorage.setItem(this.codeword, newWord);
  }

  /**
   * Gibt die vom Benutzer gewählte Theme-Präferenz zurück:
   * "system" (Standard), "light" oder "dark".
   */
  public getThemePreference(): string {
    let preference = localStorage.getItem(this.themePreference);
    return preference == "light" || preference == "dark" ? preference : "system";
  }

  public setThemePreference(preference: string): void {
    localStorage.setItem(this.themePreference, preference);
  }

  public getExpanded(location: string): boolean {
    return localStorage.getItem(location) != null;
  }

  public setExpanded(location: string, expanded: boolean) {
    if (expanded) {
      localStorage.setItem(location, "expanded");
    } else {
      localStorage.removeItem(location);
    }
  }
}
