import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { FaFileDownload, FaFilePdf, FaFileExcel, FaChartBar, FaCalendarAlt, FaFilter, FaSearch } from 'react-icons/fa';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import './Rapport.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

const Rapport = () => {
  const [activeTab, setActiveTab] = useState('monthly');
  const [selectedPeriod, setSelectedPeriod] = useState('mensuel');
  const [selectedTaxType, setSelectedTaxType] = useState('tous');
  const [selectedRegion, setSelectedRegion] = useState('toutes');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const reportData = {
    declarations: {
      validees: 1245,
      enAttente: 89,
      rejetees: 23
    },
    recettes: {
      tva: 45000000,
      irsa: 23000000,
      is: 18000000,
      ir: 12000000
    },
    comparaison: {
      paiements: 12,
      declarations: -3
    },
    moyensPaiement: {
      mobileMoney: 65,
      banque: 25,
      especes: 10
    }
  };

  const contribuablesData = [
    { id: 1, nif: 'NIF001234', nom: 'RAKOTO Jean', type: 'TVA', montant: 1500000, statut: 'Payé', date: '2025-01-15' },
    { id: 2, nif: 'NIF005678', nom: 'RAZAFY Marie', type: 'IRSA', montant: 800000, statut: 'Payé', date: '2025-01-14' },
    { id: 3, nif: 'NIF009876', nom: 'ANDRY Paul', type: 'IS', montant: 2300000, statut: 'En attente', date: '2025-01-13' },
    { id: 4, nif: 'NIF005432', nom: 'HERY Sophie', type: 'IR', montant: 450000, statut: 'Payé', date: '2025-01-12' },
    { id: 5, nif: 'NIF001098', nom: 'RABE Michel', type: 'TVA', montant: 1200000, statut: 'Payé', date: '2025-01-11' }
  ];

  const receiptsData = [
    { id: 1, reference: 'REC-2025-001', nif: 'NIF001234', contribuable: 'RAKOTO Jean', type: 'Mobile Money', montant: 1500000, date: '2025-01-15' },
    { id: 2, reference: 'REC-2025-002', nif: 'NIF005678', contribuable: 'RAZAFY Marie', type: 'Banque', montant: 800000, date: '2025-01-14' },
    { id: 3, reference: 'REC-2025-003', nif: 'NIF001098', contribuable: 'RABE Michel', type: 'Mobile Money', montant: 1200000, date: '2025-01-11' }
  ];

  const chartData = {
    declarations: {
      labels: ['Validées', 'En Attente', 'Rejetées'],
      datasets: [{
        data: [reportData.declarations.validees, reportData.declarations.enAttente, reportData.declarations.rejetees],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
        borderWidth: 0
      }]
    },
    recettes: {
      labels: ['TVA', 'IRSA', 'IS', 'IR'],
      datasets: [{
        label: 'Montant (Ar)',
        data: [reportData.recettes.tva, reportData.recettes.irsa, reportData.recettes.is, reportData.recettes.ir],
        backgroundColor: ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981'],
        borderRadius: 8
      }]
    },
    moyensPaiement: {
      labels: ['Mobile Money', 'Banque', 'Espèces'],
      datasets: [{
        data: [reportData.moyensPaiement.mobileMoney, reportData.moyensPaiement.banque, reportData.moyensPaiement.especes],
        backgroundColor: ['#F59E0B', '#3B82F6', '#10B981'],
        borderWidth: 0
      }]
    },
    evolution: {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
      datasets: [{
        label: 'Recettes (Milliards Ar)',
        data: [98, 105, 112, 108, 125, 132],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }]
    }
  };

  const generateMonthlyReport = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('RAPPORT MENSUEL FISCAL', 20, 30);
    
    doc.setFontSize(12);
    doc.text(`Période: ${selectedPeriod}`, 20, 50);
    doc.text(`Type d'impôt: ${selectedTaxType}`, 20, 60);
    doc.text(`Région: ${selectedRegion}`, 20, 70);
    doc.text(`Date de génération: ${new Date().toLocaleDateString('fr-FR')}`, 20, 80);
    
    const tableData = [
      ['Déclarations validées', reportData.declarations.validees.toLocaleString('fr-FR')],
      ['Déclarations en attente', reportData.declarations.enAttente.toLocaleString('fr-FR')],
      ['Déclarations rejetées', reportData.declarations.rejetees.toLocaleString('fr-FR')],
      ['Total TVA', `${(reportData.recettes.tva / 1000000).toFixed(1)}M Ar`],
      ['Total IRSA', `${(reportData.recettes.irsa / 1000000).toFixed(1)}M Ar`],
      ['Total IS', `${(reportData.recettes.is / 1000000).toFixed(1)}M Ar`],
      ['Total IR', `${(reportData.recettes.ir / 1000000).toFixed(1)}M Ar`]
    ];

    doc.autoTable({
      startY: 100,
      head: [['Indicateur', 'Valeur']],
      body: tableData,
      theme: 'grid'
    });

    doc.save(`rapport_mensuel_${new Date().getFullYear()}_${new Date().getMonth() + 1}.pdf`);
  };

  const exportToPDF = (type) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text(`EXPORT STATISTIQUES - ${type.toUpperCase()}`, 20, 30);
    
    if (type === 'contribuables') {
      const tableData = contribuablesData.map(item => [
        item.nif,
        item.nom,
        item.type,
        `${(item.montant / 1000).toLocaleString('fr-FR')} Ar`,
        item.statut,
        item.date
      ]);

      doc.autoTable({
        startY: 50,
        head: [['NIF', 'Contribuable', 'Type', 'Montant', 'Statut', 'Date']],
        body: tableData,
        theme: 'striped'
      });
    } else if (type === 'recus') {
      const tableData = receiptsData.map(item => [
        item.reference,
        item.nif,
        item.contribuable,
        item.type,
        `${(item.montant / 1000).toLocaleString('fr-FR')} Ar`,
        item.date
      ]);

      doc.autoTable({
        startY: 50,
        head: [['Référence', 'NIF', 'Contribuable', 'Type Paiement', 'Montant', 'Date']],
        body: tableData,
        theme: 'striped'
      });
    } else if (type === 'paiements') {
      const tableData = [
        ['Mobile Money', `${reportData.moyensPaiement.mobileMoney}%`],
        ['Banque', `${reportData.moyensPaiement.banque}%`],
        ['Espèces', `${reportData.moyensPaiement.especes}%`]
      ];

      doc.autoTable({
        startY: 50,
        head: [['Type de Paiement', 'Pourcentage']],
        body: tableData,
        theme: 'striped'
      });
    }

    doc.save(`export_${type}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportToExcel = (type) => {
    let data = [];
    let filename = '';

    if (type === 'contribuables') {
      data = contribuablesData.map(item => ({
        NIF: item.nif,
        Contribuable: item.nom,
        Type: item.type,
        Montant: item.montant,
        Statut: item.statut,
        Date: item.date
      }));
      filename = 'export_contribuables';
    } else if (type === 'recus') {
      data = receiptsData.map(item => ({
        Reference: item.reference,
        NIF: item.nif,
        Contribuable: item.contribuable,
        'Type Paiement': item.type,
        Montant: item.montant,
        Date: item.date
      }));
      filename = 'export_recus';
    } else if (type === 'paiements') {
      data = [
        { 'Type de Paiement': 'Mobile Money', Pourcentage: reportData.moyensPaiement.mobileMoney },
        { 'Type de Paiement': 'Banque', Pourcentage: reportData.moyensPaiement.banque },
        { 'Type de Paiement': 'Espèces', Pourcentage: reportData.moyensPaiement.especes }
      ];
      filename = 'export_paiements';
    } else if (type === 'statistiques') {
      data = [
        { Indicateur: 'Déclarations validées', Valeur: reportData.declarations.validees },
        { Indicateur: 'Déclarations en attente', Valeur: reportData.declarations.enAttente },
        { Indicateur: 'Déclarations rejetées', Valeur: reportData.declarations.rejetees },
        { Indicateur: 'Recettes TVA (Ar)', Valeur: reportData.recettes.tva },
        { Indicateur: 'Recettes IRSA (Ar)', Valeur: reportData.recettes.irsa },
        { Indicateur: 'Recettes IS (Ar)', Valeur: reportData.recettes.is },
        { Indicateur: 'Recettes IR (Ar)', Valeur: reportData.recettes.ir }
      ];
      filename = 'export_statistiques';
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Données');
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const downloadReceipt = (receipt) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('REÇU DE PAIEMENT FISCAL', 20, 30);
    
    doc.setFontSize(12);
    doc.text(`Référence: ${receipt.reference}`, 20, 60);
    doc.text(`NIF: ${receipt.nif}`, 20, 75);
    doc.text(`Contribuable: ${receipt.contribuable}`, 20, 90);
    doc.text(`Type de paiement: ${receipt.type}`, 20, 105);
    doc.text(`Montant: ${receipt.montant.toLocaleString('fr-FR')} Ar`, 20, 120);
    doc.text(`Date: ${receipt.date}`, 20, 135);
    
    doc.text('Ce document certifie le paiement des obligations fiscales.', 20, 170);
    doc.text('Direction Générale des Impôts', 20, 190);
    
    doc.save(`recu_${receipt.reference}.pdf`);
  };

  const downloadAllReceipts = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('COMPILATION DES REÇUS DE PAIEMENT', 20, 30);
    
    const tableData = receiptsData.map(item => [
      item.reference,
      item.nif,
      item.contribuable,
      item.type,
      `${item.montant.toLocaleString('fr-FR')} Ar`,
      item.date
    ]);

    doc.autoTable({
      startY: 50,
      head: [['Référence', 'NIF', 'Contribuable', 'Type', 'Montant', 'Date']],
      body: tableData,
      theme: 'grid'
    });

    doc.save(`tous_recus_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const filteredContribuables = contribuablesData.filter(item =>
    item.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.nif.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredReceipts = receiptsData.filter(item =>
    item.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.nif.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.contribuable.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="rapport-container">
      <div className="rapport-header">
        <h1>📊 Rapports & Export</h1>
        <p>Générer, exporter et télécharger des rapports fiscaux</p>
      </div>

      <div className="rapport-tabs">
        <button 
          className={activeTab === 'monthly' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('monthly')}
        >
          <FaChartBar /> Rapport Mensuel
        </button>
        <button 
          className={activeTab === 'statistics' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('statistics')}
        >
          <FaFileExcel /> Statistiques
        </button>
        <button 
          className={activeTab === 'receipts' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('receipts')}
        >
          <FaFileDownload /> Reçus & Justificatifs
        </button>
      </div>

      {activeTab === 'monthly' && (
        <motion.div 
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="filters-section">
            <h2>1️⃣ Générer Rapport Mensuel</h2>
            <div className="filters-row">
              <div className="filter-group">
                <label><FaCalendarAlt /> Période</label>
                <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
                  <option value="mensuel">Mensuel</option>
                  <option value="trimestriel">Trimestriel</option>
                  <option value="annuel">Annuel</option>
                </select>
              </div>
              <div className="filter-group">
                <label><FaFilter /> Type d'impôt</label>
                <select value={selectedTaxType} onChange={(e) => setSelectedTaxType(e.target.value)}>
                  <option value="tous">Tous</option>
                  <option value="tva">TVA</option>
                  <option value="irsa">IRSA</option>
                  <option value="is">IS</option>
                  <option value="ir">IR</option>
                </select>
              </div>
              <div className="filter-group">
                <label><FaFilter /> Région</label>
                <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
                  <option value="toutes">Toutes</option>
                  <option value="antananarivo">Antananarivo</option>
                  <option value="toamasina">Toamasina</option>
                  <option value="antsirabe">Antsirabe</option>
                  <option value="mahajanga">Mahajanga</option>
                </select>
              </div>
            </div>
            <button className="generate-btn" onClick={generateMonthlyReport}>
              <FaFilePdf /> Générer Rapport PDF
            </button>
          </div>

          <div className="stats-overview">
            <div className="stats-cards">
              <div className="stats-card validees">
                <h3>{reportData.declarations.validees.toLocaleString('fr-FR')}</h3>
                <p>Déclarations validées</p>
                <span className="trend positive">+{reportData.comparaison.declarations}%</span>
              </div>
              <div className="stats-card pending">
                <h3>{reportData.declarations.enAttente.toLocaleString('fr-FR')}</h3>
                <p>En attente</p>
              </div>
              <div className="stats-card rejected">
                <h3>{reportData.declarations.rejetees.toLocaleString('fr-FR')}</h3>
                <p>Rejetées</p>
              </div>
              <div className="stats-card revenue">
                <h3>{((reportData.recettes.tva + reportData.recettes.irsa + reportData.recettes.is + reportData.recettes.ir) / 1000000000).toFixed(1)}B Ar</h3>
                <p>Recettes totales</p>
                <span className="trend positive">+{reportData.comparaison.paiements}%</span>
              </div>
            </div>
          </div>

          <div className="charts-section">
            <div className="chart-container">
              <h3>Répartition des déclarations</h3>
              <Pie data={chartData.declarations} options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }} />
            </div>
            <div className="chart-container">
              <h3>Recettes par type d'impôt</h3>
              <Bar data={chartData.recettes} options={{
                responsive: true,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: function(value) {
                        return (value / 1000000) + 'M Ar';
                      }
                    }
                  }
                }
              }} />
            </div>
            <div className="chart-container">
              <h3>Moyens de paiement (%)</h3>
              <Pie data={chartData.moyensPaiement} options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }} />
            </div>
            <div className="chart-container">
              <h3>Évolution des recettes</h3>
              <Line data={chartData.evolution} options={{
                responsive: true,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }} />
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'statistics' && (
        <motion.div 
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2>2️⃣ Exporter Statistiques</h2>
          
          <div className="export-section">
            <div className="export-options">
              <div className="export-card">
                <h3>📋 Liste des Contribuables</h3>
                <p>Export détaillé des contribuables ayant déclaré et payé</p>
                <div className="export-buttons">
                  <button onClick={() => exportToPDF('contribuables')} className="pdf-btn">
                    <FaFilePdf /> PDF
                  </button>
                  <button onClick={() => exportToExcel('contribuables')} className="excel-btn">
                    <FaFileExcel /> Excel
                  </button>
                </div>
              </div>

              <div className="export-card">
                <h3>📊 Statistiques Générales</h3>
                <p>Données consolidées et indicateurs clés</p>
                <div className="export-buttons">
                  <button onClick={() => exportToPDF('statistiques')} className="pdf-btn">
                    <FaFilePdf /> PDF
                  </button>
                  <button onClick={() => exportToExcel('statistiques')} className="excel-btn">
                    <FaFileExcel /> Excel
                  </button>
                </div>
              </div>

              <div className="export-card">
                <h3>💳 Moyens de Paiement</h3>
                <p>Répartition par type de paiement utilisé</p>
                <div className="export-buttons">
                  <button onClick={() => exportToPDF('paiements')} className="pdf-btn">
                    <FaFilePdf /> PDF
                  </button>
                  <button onClick={() => exportToExcel('paiements')} className="excel-btn">
                    <FaFileExcel /> Excel
                  </button>
                </div>
              </div>
            </div>

            <div className="preview-table">
              <h3>Aperçu - Contribuables</h3>
              <div className="search-bar">
                <FaSearch />
                <input 
                  type="text"
                  placeholder="Rechercher par NIF ou nom..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <table>
                <thead>
                  <tr>
                    <th>NIF</th>
                    <th>Contribuable</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Statut</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContribuables.map(item => (
                    <tr key={item.id}>
                      <td>{item.nif}</td>
                      <td>{item.nom}</td>
                      <td><span className={`tax-type ${item.type.toLowerCase()}`}>{item.type}</span></td>
                      <td>{item.montant.toLocaleString('fr-FR')} Ar</td>
                      <td><span className={`status ${item.statut.toLowerCase().replace(' ', '-')}`}>{item.statut}</span></td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'receipts' && (
        <motion.div 
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2>3️⃣ Télécharger Reçus & Justificatifs</h2>
          
          <div className="receipts-section">
            <div className="receipts-filters">
              <div className="date-filters">
                <div className="filter-group">
                  <label>Date début</label>
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="filter-group">
                  <label>Date fin</label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <button onClick={downloadAllReceipts} className="download-all-btn">
                <FaFileDownload /> Télécharger tous les reçus
              </button>
            </div>

            <div className="receipts-table">
              <div className="search-bar">
                <FaSearch />
                <input 
                  type="text"
                  placeholder="Rechercher par référence, NIF ou contribuable..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <table>
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>NIF</th>
                    <th>Contribuable</th>
                    <th>Type Paiement</th>
                    <th>Montant</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.map(receipt => (
                    <tr key={receipt.id}>
                      <td><strong>{receipt.reference}</strong></td>
                      <td>{receipt.nif}</td>
                      <td>{receipt.contribuable}</td>
                      <td>
                        <span className={`payment-type ${receipt.type.toLowerCase().replace(' ', '-')}`}>
                          {receipt.type}
                        </span>
                      </td>
                      <td>{receipt.montant.toLocaleString('fr-FR')} Ar</td>
                      <td>{receipt.date}</td>
                      <td>
                        <button 
                          onClick={() => downloadReceipt(receipt)}
                          className="download-btn"
                        >
                          <FaFileDownload /> Télécharger
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="archive-section">
              <h3>📁 Archives</h3>
              <p>Accès aux justificatifs archivés pour audit et contrôles</p>
              <div className="archive-options">
                <button className="archive-btn">
                  <FaFileDownload /> Archives 2024
                </button>
                <button className="archive-btn">
                  <FaFileDownload /> Archives 2023
                </button>
                <button className="archive-btn">
                  <FaFileDownload /> Archives 2022
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Rapport;