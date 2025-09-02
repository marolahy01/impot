import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { FaFileDownload, FaFilePdf, FaFileExcel, FaChartBar, FaCalendarAlt, FaFilter, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import './Rapport.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

const Rapport = () => {
  const [activeTab, setActiveTab] = useState('monthly');
  const [selectedPeriod, setSelectedPeriod] = useState('mensuel');
  const [selectedTaxType, setSelectedTaxType] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('toutes');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [declarationsData, setDeclarationsData] = useState([]);
  const [receiptsData, setReceiptsData] = useState([]);

  useEffect(() => {
    fetchReportData();
    fetchDeclarations();
    fetchReceipts();
  }, [selectedPeriod, selectedTaxType, startDate, endDate, searchTerm]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/admin/payments/stats`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setReportData(response.data.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const fetchDeclarations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/admin/list`, {
        params: {
          status: selectedTaxType !== 'all' ? selectedTaxType : 'all',
          typeImpot: selectedTaxType !== 'all' ? selectedTaxType : 'all',
          periode: selectedPeriod !== 'mensuel' ? selectedPeriod : 'all',
          search: searchTerm
        },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setDeclarationsData(response.data.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des déclarations');
    } finally {
      setLoading(false);
    }
  };

  const fetchReceipts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/admin/payments`, {
        params: { 
          status: selectedTaxType !== 'all' ? selectedTaxType : 'all', 
          search: searchTerm 
        },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const payments = response.data.data.map(payment => ({
        id: payment.id,
        reference: payment.reference,
        nif: payment.nif,
        contribuable: payment.contribuable,
        type: payment.typeImpot,
        montant: payment.paymentAmount,
        dateCreation: payment.dateCreation,
        status: payment.status
      }));
      setReceiptsData(payments.filter(payment => 
        (startDate ? new Date(payment.dateCreation) >= new Date(startDate) : true) &&
        (endDate ? new Date(payment.dateCreation) <= new Date(endDate) : true)
      ));
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des reçus');
    } finally {
      setLoading(false);
    }
  };

  const chartData = reportData ? {
    declarations: {
      labels: ['Confirmés', 'En Attente', 'Rejetés'],
      datasets: [{
        data: [
          reportData.confirmed || 0,
          reportData.pending || 0,
          reportData.failed || 0
        ],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
        borderWidth: 0
      }]
    },
    recettes: {
      labels: ['Total', 'Confirmé', 'En Attente'],
      datasets: [{
        label: 'Montant (Ar)',
        data: [
          reportData.totalAmount || 0,
          reportData.confirmedAmount || 0,
          reportData.pendingAmount || 0
        ],
        backgroundColor: ['#3B82F6', '#8B5CF6', '#06B6D4'],
        borderRadius: 8
      }]
    },
    moyensPaiement: {
      labels: ['Mobile Money', 'Banque', 'Espèces'],
      datasets: [{
        data: [
          reportData.moyensPaiement?.mobileMoney || 0,
          reportData.moyensPaiement?.banque || 0,
          reportData.moyensPaiement?.especes || 0
        ],
        backgroundColor: ['#F59E0B', '#3B82F6', '#10B981'],
        borderWidth: 0
      }]
    },
    evolution: {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
      datasets: [{
        label: 'Recettes (Milliards Ar)',
        data: reportData.evolution || [0, 0, 0, 0, 0, 0],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }]
    }
  } : null;

  const filteredDeclarations = declarationsData.filter(declaration =>
    (declaration.nif?.includes(searchTerm) ||
     declaration.contribuable?.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (selectedTaxType !== 'all' ? declaration.typeImpot === selectedTaxType : true) &&
    (startDate ? new Date(declaration.dateSoumission) >= new Date(startDate) : true) &&
    (endDate ? new Date(declaration.dateSoumission) <= new Date(endDate) : true)
  );

  const filteredReceipts = receiptsData.filter(receipt =>
    (receipt.reference?.includes(searchTerm) ||
     receipt.nif?.includes(searchTerm) ||
     receipt.contribuable?.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (startDate ? new Date(receipt.dateCreation) >= new Date(startDate) : true) &&
    (endDate ? new Date(receipt.dateCreation) <= new Date(endDate) : true)
  );

  const generateReport = async (format) => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/admin/export`, {
        params: {
          format,
          status: selectedTaxType !== 'all' ? selectedTaxType : 'all',
          typeImpot: selectedTaxType !== 'all' ? selectedTaxType : 'all',
          periode: selectedPeriod !== 'mensuel' ? selectedPeriod : 'all',
          search: searchTerm
        },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (format === 'pdf') {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('RAPPORT MENSUEL FISCAL', 20, 30);
        doc.setFontSize(12);
        doc.text(`Période: ${selectedPeriod}`, 20, 50);
        doc.text(`Type d'impôt: ${selectedTaxType === 'all' ? 'Tous' : selectedTaxType}`, 20, 60);
        doc.text(`Région: ${selectedRegion}`, 20, 70);
        doc.text(`Date de génération: ${new Date().toLocaleDateString('fr-FR')}`, 20, 80);

        doc.autoTable({
          startY: 90,
          head: [['NIF', 'Contribuable', 'Type', 'Montant', 'Statut', 'Date']],
          body: filteredDeclarations.map(item => [
            item.nif,
            item.contribuable,
            item.typeImpot,
            item.montant.toLocaleString('fr-FR'),
            item.status,
            item.dateSoumission
          ])
        });
        doc.save(`rapport_fiscal_${new Date().toISOString().split('T')[0]}.pdf`);
      } else if (format === 'excel') {
        const ws = XLSX.utils.json_to_sheet(filteredDeclarations.map(item => ({
          NIF: item.nif,
          Contribuable: item.contribuable,
          Type: item.typeImpot,
          Montant: item.montant,
          Statut: item.status,
          Date: item.dateSoumission
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Rapport');
        XLSX.writeFile(wb, `rapport_fiscal_${new Date().toISOString().split('T')[0]}.xlsx`);
      }
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'exportation du rapport');
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = async (receipt) => {
    try {
      setLoading(true);
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text('REÇU DE PAIEMENT', 20, 30);
      doc.setFontSize(12);
      doc.text(`Référence: ${receipt.reference}`, 20, 50);
      doc.text(`NIF: ${receipt.nif}`, 20, 60);
      doc.text(`Contribuable: ${receipt.contribuable}`, 20, 70);
      doc.text(`Type de paiement: ${receipt.type}`, 20, 80);
      doc.text(`Montant: ${receipt.montant.toLocaleString('fr-FR')} Ar`, 20, 90);
      doc.text(`Date: ${receipt.dateCreation}`, 20, 100);
      doc.save(`recu_${receipt.reference}.pdf`);
      setError(null);
    } catch (err) {
      setError('Erreur lors du téléchargement du reçu');
    } finally {
      setLoading(false);
    }
  };

  const downloadAllReceipts = async () => {
    try {
      setLoading(true);
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text('REÇUS DE PAIEMENT', 20, 30);
      doc.setFontSize(12);
      doc.text(`Période: ${startDate || 'N/A'} - ${endDate || 'N/A'}`, 20, 50);
      
      doc.autoTable({
        startY: 60,
        head: [['Référence', 'NIF', 'Contribuable', 'Type Paiement', 'Montant', 'Date']],
        body: filteredReceipts.map(receipt => [
          receipt.reference,
          receipt.nif,
          receipt.contribuable,
          receipt.type,
          receipt.montant.toLocaleString('fr-FR'),
          receipt.dateCreation
        ])
      });
      doc.save(`recus_${new Date().toISOString().split('T')[0]}.pdf`);
      setError(null);
    } catch (err) {
      setError('Erreur lors du téléchargement des reçus');
    } finally {
      setLoading(false);
    }
  };

  const downloadArchive = async (year) => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/admin/export`, {
        params: {
          format: 'pdf',
          status: 'all',
          typeImpot: 'all',
          periode: year,
          search: ''
        },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text(`ARCHIVES FISCALES ${year}`, 20, 30);
      doc.setFontSize(12);
      doc.text(`Date de génération: ${new Date().toLocaleDateString('fr-FR')}`, 20, 50);

      doc.autoTable({
        startY: 60,
        head: [['NIF', 'Contribuable', 'Type', 'Montant', 'Statut', 'Date']],
        body: response.data.data.map(item => [
          item.nif,
          item.contribuable,
          item.typeImpot,
          item.montant.toLocaleString('fr-FR'),
          item.status,
          item.dateSoumission
        ])
      });
      doc.save(`archives_fiscales_${year}.pdf`);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || `Erreur lors du téléchargement des archives ${year}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rapport-container">
      <div className="page-header">
        <h1 className="page-title">📊 Rapports & Statistiques</h1>
        <p className="page-description">Vue d'ensemble des performances fiscales et rapports détaillés</p>
      </div>

      <div className="tabs-container">
        <button className={`tab-button ${activeTab === 'monthly' ? 'active' : ''}`} onClick={() => setActiveTab('monthly')}>
          <FaChartBar /> Rapport Mensuel
        </button>
        <button className={`tab-button ${activeTab === 'contribuables' ? 'active' : ''}`} onClick={() => setActiveTab('contribuables')}>
          <FaChartBar /> Contribuables
        </button>
        <button className={`tab-button ${activeTab === 'receipts' ? 'active' : ''}`} onClick={() => setActiveTab('receipts')}>
          <FaChartBar /> Reçus
        </button>
      </div>

      {loading && <div className="loading">Chargement...</div>}
      {error && <div className="error">{error}</div>}

      {activeTab === 'monthly' && chartData && (
        <motion.div
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="filters">
            <div className="filter-group">
              <FaCalendarAlt />
              <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
                <option value="mensuel">Mensuel</option>
                <option value="trimestriel">Trimestriel</option>
                <option value="annuel">Annuel</option>
              </select>
            </div>
            <div className="filter-group">
              <FaFilter />
              <select value={selectedTaxType} onChange={(e) => setSelectedTaxType(e.target.value)}>
                <option value="all">Tous les impôts</option>
                <option value="TVA">TVA</option>
                <option value="IRSA">IRSA</option>
                <option value="IS">IS</option>
                <option value="IR">IR</option>
              </select>
            </div>
            <div className="filter-group">
              <FaFilter />
              <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
                <option value="toutes">Toutes régions</option>
                <option value="Analamanga">Analamanga</option>
                <option value="Vakinankaratra">Vakinankaratra</option>
                <option value="Bongolava">Bongolava</option>
              </select>
            </div>
            <button onClick={() => generateReport('pdf')} className="download-btn">
              <FaFilePdf /> Télécharger PDF
            </button>
            <button onClick={() => generateReport('excel')} className="download-btn">
              <FaFileExcel /> Télécharger Excel
            </button>
          </div>

          <div className="charts-grid">
            <div className="chart-card">
              <h3>État des Paiements</h3>
              <Pie data={chartData.declarations} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="chart-card">
              <h3>Répartition des Recettes</h3>
              <Bar data={chartData.recettes} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="chart-card">
              <h3>Moyens de Paiement</h3>
              <Pie data={chartData.moyensPaiement} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="chart-card">
              <h3>Évolution des Recettes</h3>
              <Line data={chartData.evolution} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'contribuables' && (
        <motion.div
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2>2️⃣ Déclarations par Contribuable</h2>
          <div className="filters">
            <div className="search-bar">
              <FaSearch />
              <input
                type="text"
                placeholder="Rechercher par NIF ou nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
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
            <button onClick={() => generateReport('pdf')} className="download-btn">
              <FaFilePdf /> Télécharger PDF
            </button>
            <button onClick={() => generateReport('excel')} className="download-btn">
              <FaFileExcel /> Télécharger Excel
            </button>
          </div>
          <div className="contribuables-table">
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
                {filteredDeclarations.map(item => (
                  <tr key={item.id}>
                    <td>{item.nif}</td>
                    <td>{item.contribuable}</td>
                    <td><span className={`tax-type ${item.typeImpot.toLowerCase()}`}>{item.typeImpot}</span></td>
                    <td>{item.montant.toLocaleString('fr-FR')} Ar</td>
                    <td><span className={`status ${item.status.toLowerCase().replace(' ', '-')}`}>{item.status}</span></td>
                    <td>{item.dateSoumission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
                      <td>{receipt.dateCreation}</td>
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
                <button className="archive-btn" onClick={() => downloadArchive('2024')}>
                  <FaFileDownload /> Archives 2024
                </button>
                <button className="archive-btn" onClick={() => downloadArchive('2023')}>
                  <FaFileDownload /> Archives 2023
                </button>
                <button className="archive-btn" onClick={() => downloadArchive('2022')}>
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