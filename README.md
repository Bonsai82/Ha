# Mein Zuhause – eigene Haussteuerung

Installierbare Web-App (PWA) für Home Assistant, Ordner `haus/`.

- **Energie**: animiertes Haus mit allen Flüssen (Solar, Netz, Batterie, Wärmepumpe, Haushalt, Wallbox), „Woher kommt der Strom?", Tageswerte, 24-h-Verlauf
- **Auto**: Wallbox (Lademodus umschaltbar), Ladestand/Reichweite beider Fahrzeuge
- **Heizung**: Wärmepumpen-Karte, alle Thermostate, Soll ±0,5 °C, Modus
- **Licht**: Schalter + Dimmer, nach Räumen filterbar, „Alle aus"
- **Geräte**: Steckdosen/Schalter, Garagentor

## Einrichten
1. Ordner `haus/` nach `/config/www/haus/` in Home Assistant kopieren.
2. Aufrufen: `http://<HA-Adresse>:8123/local/haus/index.html`
3. In HA unter Profil → Sicherheit ein **Langzeit-Zugriffstoken** erstellen, in der App (⚙) eintragen.
4. Optional zum Homescreen hinzufügen. Vorschau ohne HA: `index.html?demo`.

Sensoren/Vorzeichen stehen oben im Skript in `CFG` (z. B. falls eine Batterie umgekehrt zählt).

## iPhone

### Variante A – ohne Mac (empfohlen zum Start)
1. `haus/` nach `/config/www/haus/` kopieren (siehe oben).
2. Auf dem iPhone in **Safari** `http(s)://<HA-Adresse>:8123/local/haus/index.html` öffnen.
3. Teilen → **Zum Home-Bildschirm**. Die App startet danach im Vollbild mit eigenem Icon.

### Variante B – echte App (Xcode, benötigt einen Mac)
Im Ordner `ios/` liegt ein fertiges Capacitor-Xcode-Projekt (Web-App eingebettet).
```bash
cd ios
npm install
npx cap sync ios        # kopiert ../haus in die App
npx cap open ios        # öffnet Xcode
```
In Xcode: Target *App* → *Signing & Capabilities* → dein Apple-Team wählen, iPhone anschließen, ▶ drücken.
Mit kostenloser Apple-ID läuft die App 7 Tage, mit Developer-Account (99 €/Jahr) unbegrenzt bzw. via TestFlight.
Nach Änderungen an `haus/` erneut `npx cap sync ios`.
In der App ⚙ öffnen und Adresse (z. B. `http://homeassistant.local:8123`) + Langzeit-Token eintragen.
