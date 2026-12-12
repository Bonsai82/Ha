# Mein Zuhause – eigene Haussteuerung

Installierbare Web-App (PWA) für Home Assistant, Ordner `haus/`.

- **Energie**: animierter Energiefluss (Solar, Netz, Batterien, Verbrauch), Autarkie, Batteriestände
- **Heizung**: alle Thermostate, Soll-Temperatur ±0,5 °C, Modus, „Alle ±1°"
- **Licht**: Schalter + Dimmer, nach Räumen filterbar, „Alle aus"
- **Geräte**: Steckdosen/Schalter, Garagentor

## Einrichten
1. Ordner `haus/` nach `/config/www/haus/` in Home Assistant kopieren.
2. Aufrufen: `http://<HA-Adresse>:8123/local/haus/index.html`
3. In HA unter Profil → Sicherheit ein **Langzeit-Zugriffstoken** erstellen, in der App (⚙) eintragen.
4. Optional zum Homescreen hinzufügen. Vorschau ohne HA: `index.html?demo`.

Sensoren/Vorzeichen stehen oben im Skript in `CFG` (z. B. falls eine Batterie umgekehrt zählt).
