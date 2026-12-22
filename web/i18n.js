// SPDX-License-Identifier: Apache-2.0
// German/English UI strings for the madpico web app. No external dependencies.
(function (root) {
	'use strict';

	const GITHUB = 'https://github.com/nebocamin/madpico';
	const ext = (href, label) => '<a href="' + href + '" target="_blank" rel="noopener">' + label + '</a>';

	const dict = {
		de: {
			pageTitle: 'madpico – dein Mini-Server fürs Reticulum-Netz',
			tagline: 'Dein Mini-Server fürs Reticulum-Netz',
			tabSetup: 'Einrichten',
			tabWrite: 'Seiten schreiben',
			tabHelp: 'Hilfe',
			themeToggle: 'Hell / Dunkel umschalten',
			copy: 'Kopieren',
			copied: 'Kopiert!',
			footerText: 'madpico ist freie Software · ' + ext(GITHUB, 'Quellcode auf GitHub') + ' · ' +
				ext('https://reticulum.network/', 'Reticulum') + ' · ' + ext('https://github.com/markqvist/NomadNet', 'NomadNet'),

			heroTitle: 'Willkommen! Dein eigener Node in drei Schritten.',
			heroLead: 'madpico macht aus einem <strong>Raspberry Pi Pico 2 W</strong> einen kleinen, stromsparenden Server für das <strong>Reticulum</strong>-Netz. Er läuft rund um die Uhr an einem USB-Netzteil und zeigt deine eigenen Seiten – lesbar mit NomadNet, ganz ohne Cloud und ohne Anmeldung.',
			badgeTime: 'ca. 5 Minuten',
			badgeNoAccount: 'kein Konto nötig',
			badgeOpen: 'freie Software',
			heroMore: 'Neu bei Reticulum? Hier kurz erklärt →',
			needsTitle: 'Das brauchst du',
			needPico: 'einen <strong>Raspberry Pi Pico 2 W</strong> – das „W“ steht für WLAN',
			needCable: 'ein <strong>USB-Kabel</strong>, das Daten überträgt (manche Kabel laden nur)',
			needBrowser: 'einen Computer mit <strong>Chrome</strong> oder <strong>Edge</strong>',
			needWifi: 'Name und Passwort deines <strong>WLANs</strong> (2,4 GHz)',
			browserUnsupported: '<strong>Dieser Browser kann nicht mit USB-Geräten sprechen.</strong> Öffne die Seite bitte in Chrome oder Edge auf einem Computer. Alternativ findest du bei Schritt 3 unter „Andere Wege“ eine Installationsdatei zum Herunterladen.',
			browserInsecure: '<strong>Diese Seite braucht eine sichere Verbindung.</strong> Öffne sie über https:// (oder lokal über http://localhost) – sonst darf der Browser nicht auf USB zugreifen.',
			writeUnsupported: '<strong>Dieser Browser kann nicht mit dem Pico sprechen.</strong> Zum Speichern auf dem Pico brauchst du Chrome oder Edge. Schreiben und als Datei herunterladen geht trotzdem.',

			step1Title: 'Mit deinem WLAN verbinden',
			step1Sub: 'Damit dein Pico ins Internet kommt.',
			ssidLabel: 'WLAN-Name (SSID)',
			ssidPlaceholder: 'z. B. MeinWLAN',
			ssidHelp: 'Nur 2,4-GHz-Netze – ein reines 5-GHz-WLAN sieht der Pico nicht.',
			passwordLabel: 'WLAN-Passwort',
			passwordHelp: 'Leer lassen, wenn dein WLAN offen ist.',
			showPassword: 'Passwort anzeigen',
			hidePassword: 'Passwort verbergen',
			privacyNote: 'Deine Angaben bleiben auf deinem Computer und dem Pico – diese Seite schickt nichts ins Internet. Für das nächste Mal merkt sich dein Browser alles außer dem Passwort.',

			step2Title: 'Einen Einstiegspunkt ins Netz wählen',
			step2Sub: 'Darüber ist dein Node für alle anderen erreichbar.',
			step2Intro: 'Dein Pico verbindet sich übers Internet mit einem anderen Reticulum-Knoten. Solche <strong>Einstiegspunkte</strong> betreiben Freiwillige auf der ganzen Welt. Such dir einen aus – am besten einen in deiner Nähe, damit das Netz dezentral bleibt:',
			step2Pick: 'Nimm einen Eintrag vom Typ <strong>TCP</strong> oder <strong>Backbone</strong> und übertrag Adresse und Port. Tipp: Du kannst die dort kopierte Konfiguration einfach ins Adressfeld einfügen – Adresse und Port werden automatisch übernommen.',
			hostLabel: 'Adresse',
			hostPlaceholder: 'z. B. rns.example.org oder 192.168.1.10',
			portLabel: 'Port',
			entryParsed: '✓ Übernommen: {host}, Port {port}',
			ownRnsdSummary: 'Ich habe meinen eigenen Reticulum-Rechner (rnsd)',
			ownRnsdText: 'Dann kann sich der Pico direkt mit ihm verbinden. Füg diesen Abschnitt in <code>~/.reticulum/config</code> unter <code>[interfaces]</code> ein, starte rnsd neu und trag oben die IP-Adresse des Rechners ein:',
			ownRnsdTransport: 'Damit dein Node auch von außen erreichbar ist, braucht dieser Rechner selbst eine Verbindung ins Netz und <code>enable_transport = Yes</code> im Abschnitt <code>[reticulum]</code>.',
			nodeNameLabel: 'Name deines Nodes',
			nodeNameHelp: 'So sehen dich andere in NomadNet – zum Beispiel „Annas Garten-Pico“.',
			errSsidMissing: 'Bitte gib den Namen deines WLANs ein.',
			errHostMissing: 'Bitte such dir einen Einstiegspunkt aus und trag seine Adresse ein.',
			errHostInvalid: 'Die Adresse sieht nicht richtig aus – bitte nur Hostname oder IP-Adresse, ohne Leerzeichen.',
			errPort: 'Der Port ist eine Zahl zwischen 1 und 65535 (meist 4242).',
			errTooLong: 'Zu lang – höchstens {max} Zeichen.',
			setupIncomplete: 'Fast geschafft! Bitte ergänze zuerst die markierten Angaben.',

			step3Title: 'madpico auf den Pico installieren',
			step3Sub: 'Dauert etwa eine Minute.',
			howto1: 'Halte die weiße <strong>BOOTSEL</strong>-Taste auf dem Pico gedrückt …',
			howto2: '… steck den Pico per USB an den Computer und lass die Taste dann los. Es erscheint ein Laufwerk namens <strong>RP2350</strong> – das ist richtig so.',
			howto3: 'Klick auf <strong>madpico installieren</strong> und wähl im Fenster des Browsers <strong>RP2350 Boot</strong> aus.',
			flashBtn: 'madpico installieren',
			fwLoading: 'Installationsdatei wird geladen …',
			fwLoaded: '✓ Installationsdatei bereit ({kb} KB)',
			fwFailed: 'Die Installationsdatei konnte nicht geladen werden ({error}). Seiten schreiben geht trotzdem.',
			fwNotLoaded: 'Installationsdatei nicht geladen: {error}',
			noFirmware: 'Die Installationsdatei ist noch nicht geladen.',
			rebootHint: 'Läuft auf dem Pico schon madpico? Dann geht es auch ohne Taste:',
			bootloaderBtn: 'in den Installationsmodus neu starten',
			phaseConnect: 'Verbinden',
			phaseWrite: 'Installieren',
			phaseVerify: 'Prüfen',
			phaseRestart: 'Neustart',
			phaseFinish: 'Einrichten',
			detailsSummary: 'Technische Details',
			altSummary: 'Andere Wege & Extras',
			altUf2Title: 'Installationsdatei herunterladen',
			altUf2Text: 'Für Browser ohne USB-Zugriff (z. B. Firefox oder Safari): Datei herunterladen, den Pico im Installationsmodus anstecken (BOOTSEL) und die Datei auf das Laufwerk <strong>RP2350</strong> ziehen. Deine Angaben von oben sind schon darin enthalten. Den Announce-Stamp setzt du danach mit Chrome oder Edge hier unten.',
			downloadUf2: 'Installationsdatei herunterladen',
			altStampTitle: 'Announce-Stamp prüfen',
			altStampText: 'Passiert normalerweise automatisch. Taucht dein Node im Netz nicht auf? Dann steck den Pico ganz normal an (ohne BOOTSEL) und klick hier.',
			stampBtn: 'Announce-Stamp prüfen',
			warnCredentials: 'Gut zu wissen: Das WLAN-Passwort liegt unverschlüsselt auf dem Pico. Installierst du später neu, bleiben Adresse und Seiten deines Nodes erhalten.',

			errorTitle: 'Das hat leider nicht geklappt.',
			errorGeneric: 'Steck den Pico noch einmal im Installationsmodus an (BOOTSEL) und versuch es erneut.',
			errorAccess: 'Der Browser darf nicht auf den Pico zugreifen.',
			errorLost: 'Die Verbindung zum Pico ist abgebrochen. Steck ihn noch einmal im Installationsmodus an (BOOTSEL) und versuch es erneut – am besten direkt am Computer, ohne USB-Hub.',
			errorMismatch: 'Beim Prüfen ist ein Fehler aufgefallen. Bitte installier noch einmal; probier notfalls ein anderes USB-Kabel.',
			errorMoreHelp: 'Mehr Tipps in der Hilfe →',
			errorDetails: 'Technische Meldung: {error}',
			doneTitle: 'Geschafft! „{name}“ ist installiert.',
			doneText: 'Dein Pico verbindet sich jetzt mit deinem WLAN und meldet sich im Reticulum-Netz an. Nach ein paar Minuten ist er für andere sichtbar.',
			addressLabel: 'Adresse deines Nodes:',
			addressLater: 'Die Adresse deines Nodes siehst du, sobald du den Pico unter „Seiten schreiben“ verbindest.',
			gotoWriteBtn: 'Jetzt deine erste Seite schreiben',
			seePageBtn: 'So siehst du deine Seite',

			settingsPatched: 'Deine Einstellungen sind eingetragen.',
			chooseDevice: 'Wähl im Fenster des Browsers „RP2350 Boot“ aus und klick auf „Verbinden“.',
			bootloaderConnected: 'Verbunden mit dem Pico ({target}).',
			flashWriting: 'Installiere madpico … {pct} %',
			firmwareWritten: 'madpico ist übertragen ({sectors} Sektoren).',
			flashVerifying: 'Prüfe die Installation … {pct} %',
			flashMismatch: 'Fehler beim Prüfen an Adresse 0x{addr}.',
			flashRestarting: 'Der Pico startet neu …',
			flashDone: 'madpico ist installiert – der Pico startet als „{name}“.',
			flashReady: 'Fertig! Dein Node ist bereit.',
			flashCancelled: 'Kein Gerät ausgewählt. Taucht „RP2350 Boot“ nicht in der Liste auf? Dann ist der Pico nicht im Installationsmodus: BOOTSEL halten, neu anstecken, loslassen – und notfalls ein anderes USB-Kabel probieren.',
			errorPrefix: 'Fehler: {error}',
			flashAccessDenied: 'Linux: Deinem Benutzer fehlen die Rechte für USB-Geräte. Kopier einmal die udev-Regel aus der Hilfe („Der Browser findet meinen Pico nicht“) ins Terminal, steck den Pico dann neu an und lad diese Seite neu. Ohne Terminal: Installationsdatei unter „Andere Wege“ herunterladen und auf das Laufwerk RP2350 ziehen.',
			flashAccessDeniedWin: 'Windows: Der Pico bringt seinen Treiber (WinUSB) selbst mit. Wurde früher mit Zadig ein anderer Treiber für „RP2350 Boot“ installiert, stell ihn mit Zadig wieder auf WinUSB um und steck den Pico neu an. Oder: Installationsdatei unter „Andere Wege“ herunterladen und auf das Laufwerk RP2350 ziehen.',
			flashAccessDeniedOther: 'Meist hält ein anderes Programm den Pico fest (z. B. Thonny, die Arduino IDE, picotool oder ein anderer Browser-Tab). Schließ es und steck den Pico neu an. Oder: Installationsdatei unter „Andere Wege“ herunterladen und auf das Laufwerk RP2350 ziehen.',
			warnHttps: 'Achtung: USB-Zugriff geht nur über https:// oder http://localhost.',
			warnNoWebUsb: 'Dieser Browser kann nicht mit USB-Geräten sprechen – nimm Chrome oder Edge oder lad unter „Andere Wege“ die Installationsdatei herunter.',
			warnNoWebSerial: 'Dieser Browser kann nicht mit dem Pico sprechen (kein WebSerial) – nimm Chrome oder Edge.',
			uf2Downloaded: '„madpico-configured.uf2“ ist heruntergeladen. Pico im Installationsmodus anstecken und die Datei auf das Laufwerk RP2350 ziehen.',
			webSerialMissingBoot: 'Dieser Browser kann den Pico nicht neu starten – halt beim Anstecken einfach BOOTSEL gedrückt.',
			rebootTriggered: 'Der Pico startet im Installationsmodus neu. Klick jetzt auf „madpico installieren“.',
			rebootFailed: 'Neustart hat nicht geklappt: {error}',
			rebootNoReaction: 'Der Pico hat nicht reagiert. Läuft darauf wirklich madpico? Sonst: BOOTSEL halten und den Pico neu anstecken.',
			rebootNoPort: 'Kein Pico ausgewählt. Siehst du schon das Laufwerk RP2350, ist der Pico bereits im Installationsmodus – dann direkt auf „madpico installieren“ klicken.',
			serialBusy: 'Der Pico ist gerade belegt: Schließ andere Browser-Tabs mit dieser Seite und Programme wie Thonny, die Arduino IDE oder einen Serial-Monitor.',
			serialAccessDenied: ' Linux: Dein Benutzer muss in der Gruppe „dialout“ sein (Arch: „uucp“): sudo usermod -aG dialout $USER – danach ab- und wieder anmelden.',

			stampConnecting: 'Verbinde mit dem Pico …',
			stampNeedClick: 'Fast fertig: Den Announce-Stamp richtet die Seite ein, sobald du den Pico unter „Seiten schreiben“ verbindest.',
			stampWaiting: 'Warte, bis der Pico gestartet ist – beim ersten Mal kann das bis zu einer Minute dauern …',
			stampBusy: 'Einen Moment – der Announce-Stamp wird gerade eingerichtet.',
			stampAlreadyValid: 'Der Announce-Stamp ist vorhanden – alles bereit.',
			stampMining: 'Berechne den Announce-Stamp (ein kleiner Rechennachweis, dauert ein paar Sekunden) …',
			stampProgress: 'Berechne den Announce-Stamp … {m} Mio. Versuche, {s} s',
			stampStoring: 'Speichere den Announce-Stamp auf dem Pico …',
			stampDone: 'Announce-Stamp gespeichert – dein Node kann sich jetzt im Netz bekannt machen.',
			stampFailed: 'Der Announce-Stamp konnte nicht gesetzt werden: {error}',
			stampDeferred: 'Den Announce-Stamp richtet die Seite ein, wenn du den Pico unter „Seiten schreiben“ verbindest ({error}).',
			stampNoSerial: 'Dieser Browser kann nicht mit dem Pico sprechen (kein WebSerial) – nimm Chrome oder Edge.',
			stampNoResponse: 'Der Pico antwortet nicht.',

			notConnectedErr: 'Nicht verbunden.',
			noResponseErr: 'Keine Antwort vom Pico ({rx} Bytes empfangen).',
			unknownPicoError: 'Unbekannter Fehler vom Pico',
			unexpectedResponse: 'Unerwartete Antwort: {line}',
			webSerialUnsupported: 'Dieser Browser kann nicht mit dem Pico sprechen – nimm Chrome oder Edge.',
			bootloaderPid: 'Der Pico ist gerade im Installationsmodus (BOOTSEL). Steck ihn ohne die Taste neu an und verbinde dich dann.',
			invalidDataResponse: 'Ungültige Antwort: {line}',
			crcError: 'Prüfsummenfehler beim Laden (erwartet {expected}, erhalten {actual})',

			connTitleOff: 'Verbinde deinen Pico',
			connTextOff: 'Steck den Pico ganz normal per USB an – diesmal ohne die BOOTSEL-Taste – und klick auf „Pico verbinden“. Im Fenster des Browsers wählst du den Eintrag mit „Pico“ im Namen.',
			connTitleOn: 'Verbunden mit {info}',
			connTextOn: 'Alles, was du speicherst, ist sofort online.',
			connectBtn: 'Pico verbinden',
			disconnectBtn: 'Trennen',
			addressShort: 'Adresse',
			storageLabel: 'Speicher',
			storageText: '{used} von {total} KB',
			offlineNote: 'Du kannst auch ohne Pico schreiben – deine Entwürfe bleiben in diesem Browser gespeichert.',
			connectedInfo: 'Verbunden mit {info}.',
			pagesTitle: 'Deine Seiten',
			refresh: 'Liste aktualisieren',
			newPage: 'Neue Seite',
			startPage: 'Startseite',
			notConnectedYet: 'Verbinde deinen Pico, um seine Seiten zu sehen.',
			noPagesFound: 'Noch keine Seiten – schreib deine erste!',
			pageListHint: 'Klick auf eine Seite, um sie zu bearbeiten.',
			pageName: 'Seitenname',
			pageNamePlaceholder: 'index',
			pageNameHelp: '„index“ ist deine Startseite. Jeder andere Name wird eine weitere Seite, zum Beispiel „blog“.',
			formatLabel: 'Format',
			modeGroup: 'Format wählen',
			modeHelpMd: 'Markdown ist einfach und weit verbreitet – beim Speichern wird es für NomadNet umgewandelt. Nicht sicher? Dann nimm dieses.',
			modeHelpGmi: 'Gemtext ist das schlichte Format aus dem Gemini-Netz – beim Speichern wird es für NomadNet umgewandelt.',
			modeHelpMu: 'Micron ist das eigene Format von NomadNet – es wird genau so gespeichert, wie du es schreibst.',
			saveSync: 'Auf dem Pico speichern',
			togglePreviewOn: 'Vorschau',
			togglePreviewOff: 'Vorschau aus',
			toggleFocusOn: 'Fokus',
			toggleFocusOff: 'Fokus beenden',
			focusTitle: 'Ablenkungsfrei schreiben (Esc beendet)',
			undoConvertTitle: 'Letzte Umwandlung rückgängig machen',
			undoConvert: '↶ Umwandlung rückgängig',
			moreBtn: 'Mehr',
			insertTemplate: 'Vorlage einfügen',
			tplIndex: 'Startseite',
			tplNote: 'Notiz',
			tplLog: 'Logbuch-Eintrag',
			loadFromPico: 'Version vom Pico laden',
			downloadMu: 'Als .mu-Datei herunterladen',
			deleteBtn: 'Seite vom Pico löschen',
			previewLabel: 'Vorschau (Micron)',
			previewHint: 'so wird es gespeichert',
			chars: '{n} Zeichen',
			charMeta: '{input} · {bytes} Bytes auf dem Pico',
			placeholderMd: '# Meine Seite\n\nSchreib hier los …',
			placeholderMu: '>Meine Seite\n\nMicron direkt schreiben – wird genau so gespeichert.',
			placeholderGmi: '# Meine Seite\n\nSchreib hier in Gemtext …\n\n=> about.gmi Über mich',

			statusReady: 'Bereit.',
			statusWelcome: 'Das ist deine Startseite. Pass sie an – und klick dann auf „Auf dem Pico speichern“.',
			statusConverted: '{from} → {to}: umgewandelt, du kannst direkt weiterschreiben.',
			statusModeMu: 'Micron: Dein Text wird genau so gespeichert, wie er hier steht.',
			statusModeGmi: 'Gemtext: wird beim Speichern für NomadNet umgewandelt.',
			statusModeMd: 'Markdown: wird beim Speichern für NomadNet umgewandelt.',
			statusRefreshing: 'Lade die Seitenliste …',
			statusConnectedSimple: 'Verbunden – {n} Seite(n) auf dem Pico.',
			statusLoadFailed: 'Die Seitenliste konnte nicht geladen werden: {error}',
			statusConnecting: 'Verbinde …',
			statusConnectFailed: 'Verbinden hat nicht geklappt: {error}{hint}',
			statusConnectHint: ' · Ist der Pico normal angesteckt (nicht im Installationsmodus)? Direkt nach der Installation braucht er bis zu einer Minute zum Starten.',
			statusPickCancelled: 'Kein Pico ausgewählt. Taucht er nicht in der Liste auf? Steck ihn ohne BOOTSEL-Taste an und probier notfalls ein anderes USB-Kabel.',
			statusDisconnected: 'Getrennt.',
			statusDraftLoaded: 'Dein Entwurf von „{path}“ ist geöffnet ({mode}). Die gespeicherte Version vom Pico gibt es unter „Mehr“.',
			statusLoadingPage: 'Öffne „{name}“ …',
			statusLoadedFromPico: '„{name}“ ist geöffnet – im Micron-Format, so wie es auf dem Pico liegt. Lieber Markdown? Oben einfach umschalten.',
			statusLoadPageFailed: 'Öffnen hat nicht geklappt: {error}',
			statusNeedName: 'Gib der Seite bitte einen Namen, z. B. „index“ oder „blog“.',
			statusNeedConnect: 'Verbinde zuerst deinen Pico (oben auf „Pico verbinden“). Dein Text ist als Entwurf gesichert.',
			statusInvalidName: 'Bitte nur Buchstaben, Zahlen sowie . _ - und / im Namen verwenden.',
			statusTooBig: 'Die Seite ist zu groß ({bytes} Bytes) – höchstens 16 KB passen auf eine Seite.',
			statusUploading: 'Wandle {mode} um und speichere „{name}“ …',
			statusUploadingMu: 'Speichere „{name}“ …',
			statusSynced: 'Gespeichert! „{name}“ ist jetzt auf deinem Pico ({bytes} Bytes, {origin}).',
			originMu: 'Micron',
			originConverted: 'aus {mode} umgewandelt',
			statusSyncFailed: 'Speichern hat nicht geklappt: {error}',
			confirmDelete: 'Die Seite „{name}“ wirklich vom Pico löschen?',
			confirmDiscard: 'Deinen ungespeicherten Text verwerfen?',
			statusDeleting: 'Lösche „{name}“ …',
			statusDeleted: '„{name}“ ist gelöscht.',
			statusDeleteFailed: 'Löschen hat nicht geklappt: {error}',
			statusNewPage: 'Neue Seite: Gib ihr einen Namen und schreib los.',
			statusDownloaded: 'Heruntergeladen: {name}',
			statusUndoDone: 'Rückgängig gemacht – wieder {mode}.',
			confirmTemplate: 'Vorlage einfügen? Dein Text bleibt erhalten, die Vorlage kommt ans Ende.',

			cheatTitle: 'Kleine Formatierungshilfe',
			cheatMd: '<table><thead><tr><th>Du schreibst</th><th>Das wird daraus</th></tr></thead><tbody>' +
				'<tr><td><code># Titel</code></td><td>große Überschrift</td></tr>' +
				'<tr><td><code>## Abschnitt</code></td><td>Zwischenüberschrift</td></tr>' +
				'<tr><td><code>**fett**</code> · <code>*kursiv*</code></td><td><strong>fett</strong> · <em>kursiv</em></td></tr>' +
				'<tr><td><code>- Punkt</code></td><td>Aufzählung</td></tr>' +
				'<tr><td><code>[Über mich](about)</code></td><td>Link zu deiner Seite „about“</td></tr>' +
				'<tr><td><code>[Status](status)</code></td><td>Link zur eingebauten Statusseite</td></tr>' +
				'<tr><td>eine leere Zeile</td><td>neuer Absatz</td></tr></tbody></table>',
			cheatGmi: '<table><thead><tr><th>Du schreibst</th><th>Das wird daraus</th></tr></thead><tbody>' +
				'<tr><td><code># Titel</code></td><td>Überschrift (auch <code>##</code> und <code>###</code>)</td></tr>' +
				'<tr><td><code>* Punkt</code></td><td>Aufzählung</td></tr>' +
				'<tr><td><code>=&gt; about.gmi Über mich</code></td><td>Link in einer eigenen Zeile</td></tr>' +
				'<tr><td><code>&gt; Zitat</code></td><td>Zitat</td></tr>' +
				'<tr><td><code>```</code></td><td>vorformatierter Block an/aus</td></tr></tbody></table>',
			cheatMu: '<table><thead><tr><th>Du schreibst</th><th>Das wird daraus</th></tr></thead><tbody>' +
				'<tr><td><code>&gt;Titel</code></td><td>Überschrift</td></tr>' +
				'<tr><td><code>&gt;&gt;Abschnitt</code></td><td>Zwischenüberschrift</td></tr>' +
				'<tr><td><code>`!fett`!</code> · <code>`*kursiv`*</code> · <code>`_unterstrichen`_</code></td><td>Hervorhebungen</td></tr>' +
				'<tr><td><code>`[Über mich`:/page/about.mu]</code></td><td>Link zu deiner Seite „about“</td></tr>' +
				'<tr><td><code>`Ff00rot`f</code></td><td>Farbe (drei Hex-Ziffern)</td></tr>' +
				'<tr><td><code>-</code></td><td>Trennlinie</td></tr></tbody></table>',
			cheatFoot: 'Die Seite <code>status</code> gibt es automatisch: Sie zeigt, wie es deinem Pico geht. Mehr über Micron steht in NomadNet unter „Guide“.',

			helpTitle: 'Hilfe & Hintergrund',
			helpIntro: 'Alles Wichtige zu Reticulum, NomadNet und deinem Pico – in einfachen Worten.',
			faqWhatTitle: 'Was ist Reticulum – und was macht mein Pico dabei?',
			faqWhatBody: '<p><strong>Reticulum</strong> ist ein freies, verschlüsseltes Netzwerk, das ohne zentrale Server auskommt. Es läuft über das Internet und WLAN, aber auch über Funk (zum Beispiel LoRa) – und verbindet Geräte direkt miteinander.</p>' +
				'<p>Jede Adresse ist ein kryptografischer Schlüssel: Niemand muss dich freischalten, und niemand kann dir deine Adresse wegnehmen. Verbindungen sind Ende-zu-Ende verschlüsselt.</p>' +
				'<p>Dein Pico wird darin ein <strong>Node</strong>: ein kleiner Server, der deine Seiten anbietet und sich regelmäßig im Netz bekannt macht. Gelesen werden die Seiten mit <strong>NomadNet</strong> – ein bisschen wie Webseiten, nur ohne Werbung, Tracking und Großkonzerne.</p>' +
				'<p>Mehr erfährst du auf ' + ext('https://reticulum.network/', 'reticulum.network') + '.</p>',
			faqSeeTitle: 'Wie sehe ich meine Seite?',
			faqSeeBody1: '<p>Du brauchst ein Programm für Reticulum, das Seiten anzeigen kann – zum Beispiel <strong>NomadNet</strong> (im Terminal; installieren mit <code>pipx install nomadnet</code> oder <code>pip install nomadnet</code>, starten mit <code>nomadnet</code>) oder <strong>Reticulum MeshChat</strong> (mit Fenster).</p>' +
				'<p>Damit dein Computer den Pico findet, braucht auch er eine Verbindung ins Netz. Am einfachsten nimmst du denselben Einstiegspunkt wie dein Pico: Füg diese Zeilen in <code>~/.reticulum/config</code> unter <code>[interfaces]</code> ein (die Werte stammen aus Schritt 2):</p>',
			faqSeeBody2: '<p>Nach ein paar Minuten taucht dein Node unter seinem Namen in NomadNet bei den Ankündigungen (<em>Announces</em>) im Bereich „Network“ auf. Wähl ihn aus, um deine Startseite zu öffnen. Die Adresse deines Nodes siehst du auch unter „Seiten schreiben“, sobald der Pico verbunden ist.</p>',
			faqEntryTitle: 'Was ist ein Einstiegspunkt?',
			faqEntryBody: '<p>Dein Pico hat WLAN, aber kein eigenes Funkgerät. Deshalb verbindet er sich über das Internet (per TCP) mit einem anderen Reticulum-Knoten – dem <strong>Einstiegspunkt</strong>. Darüber ist er für das ganze Netz erreichbar.</p>' +
				'<p>Öffentliche Einstiegspunkte findest du auf ' + ext('https://directory.rns.recipes/', 'directory.rns.recipes') + ' und ' + ext('https://rmap.world/', 'rmap.world') + '. Nimm am besten einen in deiner Nähe: Wenn alle denselben bekannten Knoten nutzen, wird das Netz anfällig.</p>' +
				'<p>Noch besser ist ein eigener Einstiegspunkt, zum Beispiel ein Raspberry Pi oder ein alter Rechner mit Reticulum (rnsd) bei dir zu Hause. Wie du den Pico damit verbindest, steht in Schritt 2 unter „Ich habe meinen eigenen Reticulum-Rechner“.</p>',
			faqWifiTitle: 'Warum nur 2,4-GHz-WLAN?',
			faqWifiBody: '<p>Der WLAN-Chip des Pico 2 W funkt nur auf 2,4 GHz. Die meisten Router senden auf 2,4 und 5 GHz – oft unter demselben Namen, dann klappt es automatisch. Hat dein Router für 5 GHz einen eigenen Namen, nimm den anderen.</p>' +
				'<p>Die kleine Antenne des Pico ist schwächer als die eines Laptops. Findet er dein WLAN nicht, stell ihn näher an den Router.</p>',
			faqStampTitle: 'Was ist der Announce-Stamp?',
			faqStampBody: '<p>Damit andere deinen Node finden, schickt er regelmäßig eine Ankündigung (<em>Announce</em>) ins Netz. Seit Reticulum 1.6.2 braucht jede Ankündigung einen kleinen Rechennachweis, den <strong>Announce-Stamp</strong> – das schützt das Netz vor Spam.</p>' +
				'<p>Für den Pico wäre das viel Rechenarbeit. Deshalb berechnet diese Seite den Stamp einmalig auf deinem Computer (ein paar Sekunden) und speichert ihn auf dem Pico. Das passiert automatisch nach der Installation oder wenn du den Pico unter „Seiten schreiben“ verbindest.</p>',
			faqPrivacyTitle: 'Sind meine Daten sicher?',
			faqPrivacyBody: '<ul><li>Diese Seite läuft komplett in deinem Browser. WLAN-Daten und Texte werden nirgendwohin hochgeladen.</li>' +
				'<li>Das WLAN-Passwort liegt unverschlüsselt auf dem Pico. Wer ihn in die Hand bekommt, kann es auslesen – im Zweifel nimm ein eigenes Gäste-WLAN.</li>' +
				'<li>Deine Seiten sind öffentlich: Jeder im Reticulum-Netz kann sie lesen.</li>' +
				'<li>Der geheime Schlüssel deines Nodes entsteht auf dem Pico und wird nicht übertragen.</li></ul>',
			faqTroubleTitle: 'Der Browser findet meinen Pico nicht',
			faqTroubleBody1: '<ul><li><strong>Chrome oder Edge benutzen</strong> – Firefox und Safari können nicht mit USB-Geräten sprechen.</li>' +
				'<li><strong>Anderes USB-Kabel probieren.</strong> Viele Kabel laden nur und übertragen keine Daten.</li>' +
				'<li><strong>Zum Installieren</strong> muss der Pico im Installationsmodus sein: BOOTSEL halten, anstecken, loslassen. Im Fenster des Browsers heißt er dann „RP2350 Boot“.</li>' +
				'<li><strong>Zum Seiten schreiben</strong> steckst du ihn ganz normal an, ohne BOOTSEL.</li>' +
				'<li><strong>Nur ein Programm gleichzeitig:</strong> Schließ andere Browser-Tabs mit dieser Seite und Programme wie Thonny, die Arduino IDE oder einen Serial-Monitor.</li></ul>' +
				'<h4>Linux</h4><p>Meldet der Browser „Access denied“, fehlen deinem Benutzer die Rechte für USB-Geräte. Führ diese Befehle einmal im Terminal aus und steck den Pico danach neu an:</p>',
			faqTroubleBody2: '<p>Für „Seiten schreiben“ muss dein Benutzer außerdem in der Gruppe <code>dialout</code> sein (Arch: <code>uucp</code>): <code>sudo usermod -aG dialout $USER</code>, danach ab- und wieder anmelden.</p>' +
				'<h4>Windows</h4><p>Es ist kein Treiber nötig. Hast du früher mit Zadig einen anderen Treiber für „RP2350 Boot“ installiert, stell ihn mit Zadig wieder auf <strong>WinUSB</strong> um.</p>' +
				'<h4>macOS</h4><p>Es ist kein Treiber nötig. Meldet der Browser einen Fehler, hält meist ein anderes Programm den Pico fest.</p>',
			faqUpdateTitle: 'Wie aktualisiere ich madpico?',
			faqUpdateBody: '<p>Mach die Installation unter „Einrichten“ einfach noch einmal. Adresse, Schlüssel und Seiten deines Nodes bleiben dabei erhalten – neu geschrieben werden nur das Programm sowie WLAN und Einstiegspunkt.</p>',
			faqMoreTitle: 'Für Fortgeschrittene',
			faqMoreBody: '<p>madpico ist freie Software. Im ' + ext(GITHUB, 'Projekt auf GitHub') + ' findest du den Quellcode, Werkzeuge für die Kommandozeile (z. B. <code>tools/madpico.py</code> zum Verwalten der Seiten) und technische Details zu Leistung, Speicher und Protokoll.</p>',

			tplWelcomeText: '# Willkommen auf meinem Node\n\nHallo! Diese Seite läuft auf einem kleinen **Raspberry Pi Pico 2 W** im Reticulum-Netz.\n\n## Über mich\n\nSchreib hier ein paar Sätze über dich, dein Projekt oder deinen Ort.\n\n## Mehr\n\n- [Über dieses Projekt](about)\n- [Wie geht es meinem Pico?](status)\n',
			tplIndexText: '# Mein Node\n\nWillkommen! Schön, dass du vorbeischaust.\n\n## Neuigkeiten\n\n- Was gibt es Neues?\n\n## Seiten\n\n- [Über mich](about)\n- [Status](status)\n',
			tplNoteText: '# Notiz\n\nEin kurzer Gedanke.\n\n## Details\n\n- Punkt 1\n- Punkt 2\n',
			tplLogText: '# Logbuch\n\n*Datum:* {date}\n\nWas heute passiert ist.\n\n## Beobachtungen\n\n- …\n\n## Als Nächstes\n\n- …\n'
		},
		en: {
			pageTitle: 'madpico – your tiny server for the Reticulum network',
			tagline: 'Your tiny server for the Reticulum network',
			tabSetup: 'Set up',
			tabWrite: 'Write pages',
			tabHelp: 'Help',
			themeToggle: 'Switch light / dark',
			copy: 'Copy',
			copied: 'Copied!',
			footerText: 'madpico is free software · ' + ext(GITHUB, 'Source code on GitHub') + ' · ' +
				ext('https://reticulum.network/', 'Reticulum') + ' · ' + ext('https://github.com/markqvist/NomadNet', 'NomadNet'),

			heroTitle: 'Welcome! Your own node in three steps.',
			heroLead: 'madpico turns a <strong>Raspberry Pi Pico 2 W</strong> into a small, low-power server for the <strong>Reticulum</strong> network. It runs around the clock on a USB charger and shows your own pages – readable with NomadNet, with no cloud and no sign-up.',
			badgeTime: 'about 5 minutes',
			badgeNoAccount: 'no account needed',
			badgeOpen: 'free software',
			heroMore: 'New to Reticulum? A quick intro →',
			needsTitle: 'What you need',
			needPico: 'a <strong>Raspberry Pi Pico 2 W</strong> – the “W” means WiFi',
			needCable: 'a <strong>USB cable</strong> that carries data (some cables only charge)',
			needBrowser: 'a computer with <strong>Chrome</strong> or <strong>Edge</strong>',
			needWifi: 'your <strong>WiFi</strong> name and password (2.4 GHz)',
			browserUnsupported: '<strong>This browser can’t talk to USB devices.</strong> Please open this page in Chrome or Edge on a computer. Alternatively, step 3 offers an install file to download under “Other ways”.',
			browserInsecure: '<strong>This page needs a secure connection.</strong> Open it via https:// (or locally via http://localhost) – otherwise the browser won’t allow USB access.',
			writeUnsupported: '<strong>This browser can’t talk to the Pico.</strong> Saving to the Pico needs Chrome or Edge. You can still write and download your page as a file.',

			step1Title: 'Connect to your WiFi',
			step1Sub: 'So your Pico can reach the internet.',
			ssidLabel: 'WiFi name (SSID)',
			ssidPlaceholder: 'e.g. MyWiFi',
			ssidHelp: '2.4 GHz networks only – the Pico can’t see a 5 GHz-only WiFi.',
			passwordLabel: 'WiFi password',
			passwordHelp: 'Leave empty if your WiFi is open.',
			showPassword: 'Show password',
			hidePassword: 'Hide password',
			privacyNote: 'Your details stay on your computer and the Pico – this page sends nothing to the internet. Your browser remembers everything except the password for next time.',

			step2Title: 'Choose an entry point to the network',
			step2Sub: 'This is how everyone else reaches your node.',
			step2Intro: 'Your Pico connects to another Reticulum node over the internet. Volunteers around the world run such <strong>entry points</strong>. Pick one – ideally one near you, which keeps the network decentralised:',
			step2Pick: 'Choose an entry of type <strong>TCP</strong> or <strong>Backbone</strong> and copy its address and port. Tip: you can simply paste the configuration copied there into the address field – address and port are filled in automatically.',
			hostLabel: 'Address',
			hostPlaceholder: 'e.g. rns.example.org or 192.168.1.10',
			portLabel: 'Port',
			entryParsed: '✓ Filled in: {host}, port {port}',
			ownRnsdSummary: 'I run my own Reticulum computer (rnsd)',
			ownRnsdText: 'Then the Pico can connect to it directly. Add this section to <code>~/.reticulum/config</code> under <code>[interfaces]</code>, restart rnsd and enter the computer’s IP address above:',
			ownRnsdTransport: 'For your node to be reachable from outside, that computer needs its own connection to the network and <code>enable_transport = Yes</code> in the <code>[reticulum]</code> section.',
			nodeNameLabel: 'Name of your node',
			nodeNameHelp: 'This is how others see you in NomadNet – for example “Anna’s garden Pico”.',
			errSsidMissing: 'Please enter your WiFi name.',
			errHostMissing: 'Please pick an entry point and enter its address.',
			errHostInvalid: 'That address doesn’t look right – please enter just a hostname or IP address, without spaces.',
			errPort: 'The port is a number between 1 and 65535 (usually 4242).',
			errTooLong: 'Too long – at most {max} characters.',
			setupIncomplete: 'Almost there! Please fill in the highlighted fields first.',

			step3Title: 'Install madpico on the Pico',
			step3Sub: 'Takes about a minute.',
			howto1: 'Hold down the white <strong>BOOTSEL</strong> button on the Pico …',
			howto2: '… plug the Pico into your computer via USB, then let go of the button. A drive called <strong>RP2350</strong> appears – that’s expected.',
			howto3: 'Click <strong>Install madpico</strong> and choose <strong>RP2350 Boot</strong> in the browser window.',
			flashBtn: 'Install madpico',
			fwLoading: 'Loading the install file …',
			fwLoaded: '✓ Install file ready ({kb} KB)',
			fwFailed: 'The install file could not be loaded ({error}). You can still write pages.',
			fwNotLoaded: 'Install file not loaded: {error}',
			noFirmware: 'The install file hasn’t loaded yet.',
			rebootHint: 'Is madpico already running on the Pico? Then you don’t need the button:',
			bootloaderBtn: 'restart it into install mode',
			phaseConnect: 'Connect',
			phaseWrite: 'Install',
			phaseVerify: 'Verify',
			phaseRestart: 'Restart',
			phaseFinish: 'Finish',
			detailsSummary: 'Technical details',
			altSummary: 'Other ways & extras',
			altUf2Title: 'Download the install file',
			altUf2Text: 'For browsers without USB access (like Firefox or Safari): download the file, plug in the Pico in install mode (BOOTSEL) and drag the file onto the <strong>RP2350</strong> drive. Your settings from above are already inside. Afterwards, set the announce stamp below using Chrome or Edge.',
			downloadUf2: 'Download install file',
			altStampTitle: 'Check the announce stamp',
			altStampText: 'This normally happens automatically. Your node doesn’t show up in the network? Plug the Pico in normally (without BOOTSEL) and click here.',
			stampBtn: 'Check announce stamp',
			warnCredentials: 'Good to know: the WiFi password is stored unencrypted on the Pico. If you reinstall later, your node’s address and pages are kept.',

			errorTitle: 'Sorry, that didn’t work.',
			errorGeneric: 'Plug the Pico in again in install mode (BOOTSEL) and try once more.',
			errorAccess: 'The browser isn’t allowed to access the Pico.',
			errorLost: 'The connection to the Pico was lost. Plug it in again in install mode (BOOTSEL) and try once more – ideally directly into your computer, without a USB hub.',
			errorMismatch: 'The check found an error. Please install again; if it keeps happening, try another USB cable.',
			errorMoreHelp: 'More tips in Help →',
			errorDetails: 'Technical message: {error}',
			doneTitle: 'Done! “{name}” is installed.',
			doneText: 'Your Pico is now connecting to your WiFi and announcing itself in the Reticulum network. In a few minutes it will be visible to others.',
			addressLabel: 'Your node’s address:',
			addressLater: 'You’ll see your node’s address as soon as you connect the Pico under “Write pages”.',
			gotoWriteBtn: 'Write your first page now',
			seePageBtn: 'How to view your page',

			settingsPatched: 'Your settings are filled in.',
			chooseDevice: 'Choose “RP2350 Boot” in the browser window and click “Connect”.',
			bootloaderConnected: 'Connected to the Pico ({target}).',
			flashWriting: 'Installing madpico … {pct} %',
			firmwareWritten: 'madpico transferred ({sectors} sectors).',
			flashVerifying: 'Checking the installation … {pct} %',
			flashMismatch: 'Check failed at address 0x{addr}.',
			flashRestarting: 'The Pico is restarting …',
			flashDone: 'madpico is installed – the Pico starts as “{name}”.',
			flashReady: 'All done! Your node is ready.',
			flashCancelled: 'No device selected. Don’t see “RP2350 Boot” in the list? Then the Pico isn’t in install mode: hold BOOTSEL, plug it in again, let go – and try another USB cable if needed.',
			errorPrefix: 'Error: {error}',
			flashAccessDenied: 'Linux: your user lacks permission for USB devices. Copy the udev rule from Help (“The browser can’t find my Pico”) into a terminal once, then reconnect the Pico and reload this page. Without a terminal: download the install file under “Other ways” and drag it onto the RP2350 drive.',
			flashAccessDeniedWin: 'Windows: the Pico brings its own driver (WinUSB). If Zadig was once used to install another driver for “RP2350 Boot”, switch it back to WinUSB with Zadig and reconnect the Pico. Or: download the install file under “Other ways” and drag it onto the RP2350 drive.',
			flashAccessDeniedOther: 'Usually another program is holding on to the Pico (e.g. Thonny, the Arduino IDE, picotool or another browser tab). Close it and reconnect the Pico. Or: download the install file under “Other ways” and drag it onto the RP2350 drive.',
			warnHttps: 'Note: USB access only works via https:// or http://localhost.',
			warnNoWebUsb: 'This browser can’t talk to USB devices – use Chrome or Edge, or download the install file under “Other ways”.',
			warnNoWebSerial: 'This browser can’t talk to the Pico (no WebSerial) – use Chrome or Edge.',
			uf2Downloaded: '“madpico-configured.uf2” is downloaded. Plug in the Pico in install mode and drag the file onto the RP2350 drive.',
			webSerialMissingBoot: 'This browser can’t restart the Pico – just hold BOOTSEL while plugging it in.',
			rebootTriggered: 'The Pico is restarting into install mode. Now click “Install madpico”.',
			rebootFailed: 'Restart didn’t work: {error}',
			rebootNoReaction: 'The Pico didn’t react. Is madpico really running on it? Otherwise hold BOOTSEL and plug the Pico in again.',
			rebootNoPort: 'No Pico selected. If you already see the RP2350 drive, the Pico is in install mode – just click “Install madpico”.',
			serialBusy: 'The Pico is busy right now: close other browser tabs with this page and programs like Thonny, the Arduino IDE or a serial monitor.',
			serialAccessDenied: ' Linux: your user needs to be in the “dialout” group (Arch: “uucp”): sudo usermod -aG dialout $USER – then log out and back in.',

			stampConnecting: 'Connecting to the Pico …',
			stampNeedClick: 'Almost done: the page sets up the announce stamp as soon as you connect the Pico under “Write pages”.',
			stampWaiting: 'Waiting for the Pico to start – the first time this can take up to a minute …',
			stampBusy: 'One moment – the announce stamp is being set up.',
			stampAlreadyValid: 'The announce stamp is in place – all set.',
			stampMining: 'Computing the announce stamp (a small proof of work, takes a few seconds) …',
			stampProgress: 'Computing the announce stamp … {m} M tries, {s} s',
			stampStoring: 'Saving the announce stamp on the Pico …',
			stampDone: 'Announce stamp saved – your node can now make itself known in the network.',
			stampFailed: 'The announce stamp could not be set: {error}',
			stampDeferred: 'The page sets up the announce stamp when you connect the Pico under “Write pages” ({error}).',
			stampNoSerial: 'This browser can’t talk to the Pico (no WebSerial) – use Chrome or Edge.',
			stampNoResponse: 'The Pico isn’t answering.',

			notConnectedErr: 'Not connected.',
			noResponseErr: 'No answer from the Pico ({rx} bytes received).',
			unknownPicoError: 'Unknown error from the Pico',
			unexpectedResponse: 'Unexpected answer: {line}',
			webSerialUnsupported: 'This browser can’t talk to the Pico – use Chrome or Edge.',
			bootloaderPid: 'The Pico is in install mode (BOOTSEL) right now. Plug it in again without the button, then connect.',
			invalidDataResponse: 'Invalid answer: {line}',
			crcError: 'Checksum error while loading (expected {expected}, got {actual})',

			connTitleOff: 'Connect your Pico',
			connTextOff: 'Plug the Pico in via USB as usual – this time without the BOOTSEL button – and click “Connect Pico”. In the browser window, choose the entry with “Pico” in its name.',
			connTitleOn: 'Connected to {info}',
			connTextOn: 'Everything you save goes online right away.',
			connectBtn: 'Connect Pico',
			disconnectBtn: 'Disconnect',
			addressShort: 'Address',
			storageLabel: 'Storage',
			storageText: '{used} of {total} KB',
			offlineNote: 'You can also write without the Pico – your drafts are kept in this browser.',
			connectedInfo: 'Connected to {info}.',
			pagesTitle: 'Your pages',
			refresh: 'Refresh list',
			newPage: 'New page',
			startPage: 'start page',
			notConnectedYet: 'Connect your Pico to see its pages.',
			noPagesFound: 'No pages yet – write your first one!',
			pageListHint: 'Click a page to edit it.',
			pageName: 'Page name',
			pageNamePlaceholder: 'index',
			pageNameHelp: '“index” is your start page. Any other name becomes another page, for example “blog”.',
			formatLabel: 'Format',
			modeGroup: 'Choose a format',
			modeHelpMd: 'Markdown is simple and widely used – it’s converted for NomadNet when you save. Not sure? Use this one.',
			modeHelpGmi: 'Gemtext is the plain format from the Gemini network – it’s converted for NomadNet when you save.',
			modeHelpMu: 'Micron is NomadNet’s own format – it’s saved exactly as you write it.',
			saveSync: 'Save to Pico',
			togglePreviewOn: 'Preview',
			togglePreviewOff: 'Hide preview',
			toggleFocusOn: 'Focus',
			toggleFocusOff: 'Exit focus',
			focusTitle: 'Distraction-free writing (Esc exits)',
			undoConvertTitle: 'Undo the last conversion',
			undoConvert: '↶ Undo conversion',
			moreBtn: 'More',
			insertTemplate: 'Insert template',
			tplIndex: 'Start page',
			tplNote: 'Note',
			tplLog: 'Journal entry',
			loadFromPico: 'Load version from Pico',
			downloadMu: 'Download as .mu file',
			deleteBtn: 'Delete page from Pico',
			previewLabel: 'Preview (Micron)',
			previewHint: 'this is what gets saved',
			chars: '{n} characters',
			charMeta: '{input} · {bytes} bytes on the Pico',
			placeholderMd: '# My page\n\nStart writing here …',
			placeholderMu: '>My page\n\nWrite Micron directly – saved exactly as written.',
			placeholderGmi: '# My page\n\nWrite in Gemtext here …\n\n=> about.gmi About me',

			statusReady: 'Ready.',
			statusWelcome: 'This is your start page. Make it yours – then click “Save to Pico”.',
			statusConverted: '{from} → {to}: converted, you can keep writing right away.',
			statusModeMu: 'Micron: your text is saved exactly as it is here.',
			statusModeGmi: 'Gemtext: converted for NomadNet when you save.',
			statusModeMd: 'Markdown: converted for NomadNet when you save.',
			statusRefreshing: 'Loading the page list …',
			statusConnectedSimple: 'Connected – {n} page(s) on the Pico.',
			statusLoadFailed: 'Could not load the page list: {error}',
			statusConnecting: 'Connecting …',
			statusConnectFailed: 'Could not connect: {error}{hint}',
			statusConnectHint: ' · Is the Pico plugged in normally (not in install mode)? Right after installing, it needs up to a minute to start.',
			statusPickCancelled: 'No Pico selected. Not in the list? Plug it in without the BOOTSEL button and try another USB cable if needed.',
			statusDisconnected: 'Disconnected.',
			statusDraftLoaded: 'Your draft of “{path}” is open ({mode}). The version saved on the Pico is under “More”.',
			statusLoadingPage: 'Opening “{name}” …',
			statusLoadedFromPico: '“{name}” is open – in Micron, exactly as stored on the Pico. Prefer Markdown? Just switch above.',
			statusLoadPageFailed: 'Could not open the page: {error}',
			statusNeedName: 'Please give the page a name, e.g. “index” or “blog”.',
			statusNeedConnect: 'Connect your Pico first (“Connect Pico” above). Your text is kept as a draft.',
			statusInvalidName: 'Please use only letters, digits and . _ - / in the name.',
			statusTooBig: 'The page is too large ({bytes} bytes) – a page can hold at most 16 KB.',
			statusUploading: 'Converting {mode} and saving “{name}” …',
			statusUploadingMu: 'Saving “{name}” …',
			statusSynced: 'Saved! “{name}” is now on your Pico ({bytes} bytes, {origin}).',
			originMu: 'Micron',
			originConverted: 'converted from {mode}',
			statusSyncFailed: 'Could not save: {error}',
			confirmDelete: 'Really delete the page “{name}” from the Pico?',
			confirmDiscard: 'Discard your unsaved text?',
			statusDeleting: 'Deleting “{name}” …',
			statusDeleted: '“{name}” is deleted.',
			statusDeleteFailed: 'Could not delete: {error}',
			statusNewPage: 'New page: give it a name and start writing.',
			statusDownloaded: 'Downloaded: {name}',
			statusUndoDone: 'Undone – back to {mode}.',
			confirmTemplate: 'Insert the template? Your text stays, the template goes at the end.',

			cheatTitle: 'Formatting cheat sheet',
			cheatMd: '<table><thead><tr><th>You write</th><th>You get</th></tr></thead><tbody>' +
				'<tr><td><code># Title</code></td><td>big heading</td></tr>' +
				'<tr><td><code>## Section</code></td><td>subheading</td></tr>' +
				'<tr><td><code>**bold**</code> · <code>*italic*</code></td><td><strong>bold</strong> · <em>italic</em></td></tr>' +
				'<tr><td><code>- Item</code></td><td>bullet list</td></tr>' +
				'<tr><td><code>[About me](about)</code></td><td>link to your page “about”</td></tr>' +
				'<tr><td><code>[Status](status)</code></td><td>link to the built-in status page</td></tr>' +
				'<tr><td>an empty line</td><td>new paragraph</td></tr></tbody></table>',
			cheatGmi: '<table><thead><tr><th>You write</th><th>You get</th></tr></thead><tbody>' +
				'<tr><td><code># Title</code></td><td>heading (also <code>##</code> and <code>###</code>)</td></tr>' +
				'<tr><td><code>* Item</code></td><td>bullet list</td></tr>' +
				'<tr><td><code>=&gt; about.gmi About me</code></td><td>link on its own line</td></tr>' +
				'<tr><td><code>&gt; Quote</code></td><td>quote</td></tr>' +
				'<tr><td><code>```</code></td><td>preformatted block on/off</td></tr></tbody></table>',
			cheatMu: '<table><thead><tr><th>You write</th><th>You get</th></tr></thead><tbody>' +
				'<tr><td><code>&gt;Title</code></td><td>heading</td></tr>' +
				'<tr><td><code>&gt;&gt;Section</code></td><td>subheading</td></tr>' +
				'<tr><td><code>`!bold`!</code> · <code>`*italic`*</code> · <code>`_underlined`_</code></td><td>emphasis</td></tr>' +
				'<tr><td><code>`[About me`:/page/about.mu]</code></td><td>link to your page “about”</td></tr>' +
				'<tr><td><code>`Ff00red`f</code></td><td>colour (three hex digits)</td></tr>' +
				'<tr><td><code>-</code></td><td>divider line</td></tr></tbody></table>',
			cheatFoot: 'The page <code>status</code> exists automatically and shows how your Pico is doing. NomadNet explains Micron in its “Guide”.',

			helpTitle: 'Help & background',
			helpIntro: 'Everything important about Reticulum, NomadNet and your Pico – in plain words.',
			faqWhatTitle: 'What is Reticulum – and what does my Pico do in it?',
			faqWhatBody: '<p><strong>Reticulum</strong> is a free, encrypted network that works without central servers. It runs over the internet and WiFi, but also over radio (like LoRa) – and connects devices directly with each other.</p>' +
				'<p>Every address is a cryptographic key: nobody has to approve you, and nobody can take your address away. Connections are end-to-end encrypted.</p>' +
				'<p>Your Pico becomes a <strong>node</strong> in it: a small server that offers your pages and regularly makes itself known in the network. People read the pages with <strong>NomadNet</strong> – a bit like websites, just without ads, tracking or big tech.</p>' +
				'<p>Learn more at ' + ext('https://reticulum.network/', 'reticulum.network') + '.</p>',
			faqSeeTitle: 'How do I view my page?',
			faqSeeBody1: '<p>You need a Reticulum program that can show pages – for example <strong>NomadNet</strong> (in the terminal; install with <code>pipx install nomadnet</code> or <code>pip install nomadnet</code>, start with <code>nomadnet</code>) or <strong>Reticulum MeshChat</strong> (with a window).</p>' +
				'<p>For your computer to find the Pico, it also needs a connection to the network. The easiest way is to use the same entry point as your Pico: add these lines to <code>~/.reticulum/config</code> under <code>[interfaces]</code> (the values come from step 2):</p>',
			faqSeeBody2: '<p>After a few minutes your node shows up under its name in NomadNet among the announces in the “Network” section. Select it to open your start page. You can also see your node’s address under “Write pages” once the Pico is connected.</p>',
			faqEntryTitle: 'What is an entry point?',
			faqEntryBody: '<p>Your Pico has WiFi but no radio of its own. So it connects over the internet (via TCP) to another Reticulum node – the <strong>entry point</strong>. Through it, the whole network can reach your Pico.</p>' +
				'<p>You can find public entry points at ' + ext('https://directory.rns.recipes/', 'directory.rns.recipes') + ' and ' + ext('https://rmap.world/', 'rmap.world') + '. Ideally pick one near you: if everyone uses the same well-known node, the network becomes fragile.</p>' +
				'<p>Even better is an entry point of your own, for example a Raspberry Pi or an old computer running Reticulum (rnsd) at home. Step 2 explains how to connect the Pico to it under “I run my own Reticulum computer”.</p>',
			faqWifiTitle: 'Why 2.4 GHz WiFi only?',
			faqWifiBody: '<p>The Pico 2 W’s WiFi chip only uses 2.4 GHz. Most routers send on both 2.4 and 5 GHz – often under the same name, and then it just works. If your router has a separate name for 5 GHz, use the other one.</p>' +
				'<p>The Pico’s tiny antenna is weaker than a laptop’s. If it can’t find your WiFi, move it closer to the router.</p>',
			faqStampTitle: 'What is the announce stamp?',
			faqStampBody: '<p>So that others can find your node, it regularly sends an <em>announce</em> into the network. Since Reticulum 1.6.2, every announce needs a small proof of work, the <strong>announce stamp</strong> – it protects the network from spam.</p>' +
				'<p>That would be a lot of work for the Pico. So this page computes the stamp once on your computer (a few seconds) and stores it on the Pico. This happens automatically after installing or when you connect the Pico under “Write pages”.</p>',
			faqPrivacyTitle: 'Is my data safe?',
			faqPrivacyBody: '<ul><li>This page runs entirely in your browser. WiFi details and texts are not uploaded anywhere.</li>' +
				'<li>The WiFi password is stored unencrypted on the Pico. Anyone who gets hold of it can read it out – if in doubt, use a separate guest WiFi.</li>' +
				'<li>Your pages are public: anyone in the Reticulum network can read them.</li>' +
				'<li>Your node’s secret key is created on the Pico and is never transmitted.</li></ul>',
			faqTroubleTitle: 'The browser can’t find my Pico',
			faqTroubleBody1: '<ul><li><strong>Use Chrome or Edge</strong> – Firefox and Safari can’t talk to USB devices.</li>' +
				'<li><strong>Try another USB cable.</strong> Many cables only charge and don’t carry data.</li>' +
				'<li><strong>To install</strong>, the Pico must be in install mode: hold BOOTSEL, plug in, let go. The browser window then calls it “RP2350 Boot”.</li>' +
				'<li><strong>To write pages</strong>, plug it in normally, without BOOTSEL.</li>' +
				'<li><strong>One program at a time:</strong> close other browser tabs with this page and programs like Thonny, the Arduino IDE or a serial monitor.</li></ul>' +
				'<h4>Linux</h4><p>If the browser reports “Access denied”, your user lacks permission for USB devices. Run these commands once in a terminal, then plug the Pico in again:</p>',
			faqTroubleBody2: '<p>For “Write pages”, your user also needs to be in the <code>dialout</code> group (Arch: <code>uucp</code>): <code>sudo usermod -aG dialout $USER</code>, then log out and back in.</p>' +
				'<h4>Windows</h4><p>No driver is needed. If you once installed another driver for “RP2350 Boot” with Zadig, switch it back to <strong>WinUSB</strong> with Zadig.</p>' +
				'<h4>macOS</h4><p>No driver is needed. If the browser reports an error, usually another program is holding on to the Pico.</p>',
			faqUpdateTitle: 'How do I update madpico?',
			faqUpdateBody: '<p>Just run the installation under “Set up” again. Your node’s address, key and pages are kept – only the program, WiFi and entry point are written anew.</p>',
			faqMoreTitle: 'For advanced users',
			faqMoreBody: '<p>madpico is free software. The ' + ext(GITHUB, 'project on GitHub') + ' has the source code, command-line tools (e.g. <code>tools/madpico.py</code> to manage pages) and technical details about performance, memory and the protocol.</p>',

			tplWelcomeText: '# Welcome to my node\n\nHi! This page runs on a tiny **Raspberry Pi Pico 2 W** in the Reticulum network.\n\n## About me\n\nWrite a few sentences about yourself, your project or your place.\n\n## More\n\n- [About this project](about)\n- [How is my Pico doing?](status)\n',
			tplIndexText: '# My node\n\nWelcome! Nice of you to drop by.\n\n## News\n\n- What’s new?\n\n## Pages\n\n- [About me](about)\n- [Status](status)\n',
			tplNoteText: '# Note\n\nA short thought.\n\n## Details\n\n- Point 1\n- Point 2\n',
			tplLogText: '# Journal\n\n*Date:* {date}\n\nWhat happened today.\n\n## Observations\n\n- …\n\n## Next\n\n- …\n'
		}
	};

	let lang = 'de';

	function t(key, params) {
		let str = (dict[lang] && dict[lang][key]) || dict.de[key] || key;
		if (params) {
			str = str.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? String(params[k]) : m));
		}
		return str;
	}

	function setLang(next) {
		lang = next === 'en' ? 'en' : 'de';
		return lang;
	}

	function getLang() { return lang; }

	function translateDOM(scope) {
		const rootEl = scope || document;
		rootEl.querySelectorAll('[data-i18n], [data-i18n-html], [data-i18n-placeholder], [data-i18n-title]').forEach((el) => {
			if (el.dataset.i18n) el.textContent = t(el.dataset.i18n);
			if (el.dataset.i18nHtml) el.innerHTML = t(el.dataset.i18nHtml);
			if (el.dataset.i18nPlaceholder) el.placeholder = t(el.dataset.i18nPlaceholder);
			if (el.dataset.i18nTitle) el.title = t(el.dataset.i18nTitle);
		});
	}

	root.I18N = { t: t, setLang: setLang, getLang: getLang, translateDOM: translateDOM, dict: dict };
})(typeof globalThis !== 'undefined' ? globalThis : this);
