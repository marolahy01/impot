import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { FaFileDownload, FaFilePdf, FaFileExcel, FaChartBar, FaFileAlt,FaCalendarAlt, FaFilter, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import './Rapport.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, LineElement, PointElement);

const Rapport = () => {
  const [activeTab, setActiveTab] = useState('financial');
  const [selectedPeriod, setSelectedPeriod] = useState('mensuel');
  const [selectedTaxType, setSelectedTaxType] = useState('all');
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
          search: searchTerm,
          startDate,
          endDate
        },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setReceiptsData(response.data.data);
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
        backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
        borderWidth: 0
      }]
    },
    recettes: {
      labels: ['TVA', 'IRSA', 'IS', 'IR'],
      datasets: [{
        label: 'Montant (Ar)',
        data: [
          reportData.recettes?.tva || 0,
          reportData.recettes?.irsa || 0,
          reportData.recettes?.is || 0,
          reportData.recettes?.ir || 0
        ],
        backgroundColor: ['#667eea', '#764ba2', '#06b6d4', '#10b981'],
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
        backgroundColor: ['#10b981', '#06b6d4', '#f59e0b'],
        borderWidth: 0
      }]
    },
    evolution: {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
      datasets: [{
        label: 'Évolution des Recettes',
        data: reportData.evolution || [],
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.2)',
        fill: true,
        tension: 0.4
      }]
    }
  } : null;

  const filteredReceipts = receiptsData;

  const downloadReceipt = (receipt) => {
    const doc = new jsPDF();
    doc.text(`Reçu de Paiement #${receipt.reference}`, 20, 20);
    doc.autoTable({
      startY: 30,
      head: [['Champ', 'Valeur']],
      body: [
        ['Référence', receipt.reference],
        ['NIF', receipt.nif],
        ['Contribuable', receipt.contribuable],
        ['Type', receipt.typeImpot],
        ['Montant', `${receipt.montant.toLocaleString('fr-FR')} Ar`],
        ['Date', receipt.dateCreation],
        ['Statut', receipt.status]
      ]
    });
    doc.save(`receipt_${receipt.reference}.pdf`);
  };

  return (
    <div className="rapport-container">
      {loading && <div className="loading">Chargement...</div>}
      {error && <div className="error">{error}</div>}
      <div className="rapport-header">
        <h1>Rapports & Statistiques</h1>
        <p>Vue d'ensemble des déclarations, paiements et statistiques financières</p>
      </div>
      <div className="rapport-tabs">
        <button
          className={`tab ${activeTab === 'financial' ? 'active' : ''}`}
          onClick={() => setActiveTab('financial')}
        >
          <FaChartBar /> Statistiques Financières
        </button>
        <button
          className={`tab ${activeTab === 'declarations' ? 'active' : ''}`}
          onClick={() => setActiveTab('declarations')}
        >
          <FaFileAlt /> Déclarations
        </button>
        <button
          className={`tab ${activeTab === 'receipts' ? 'active' : ''}`}
          onClick={() => setActiveTab('receipts')}
        >
          <FaFileAlt /> Reçus
        </button>
      </div>
      {activeTab === 'financial' && reportData && (
        <motion.div
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2>📊 Statistiques Financières</h2>
          <div className="filters-section">
            <h2>Filtres</h2>
            <div className="filters-row">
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
                  <option value="all">Tous</option>
                  <option value="TVA">TVA</option>
                  <option value="IRSA">IRSA</option>
                  <option value="IS">IS</option>
                  <option value="IR">IR</option>
                </select>
              </div>
            </div>
          </div>
          <div className="charts-section">
            <div className="chart-container large">
              <div className="chart-header">
                <h3>Répartition des Paiements</h3>
              </div>
              <Pie data={chartData.declarations} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="chart-container">
              <div className="chart-header">
                <h3>Recettes par Type d'Impôt</h3>
              </div>
              <Bar data={chartData.recettes} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="chart-container">
              <div className="chart-header">
                <h3>Moyens de Paiement</h3>
              </div>
              <Pie data={chartData.moyensPaiement} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
            <div className="chart-container large">
              <div className="chart-header">
                <h3>Évolution des Recettes</h3>
              </div>
              <Line data={chartData.evolution} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
          </div>
        </motion.div>
      )}
      {activeTab === 'declarations' && (
        <motion.div
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2>📑 Déclarations</h2>
          <div className="filters-section">
            <h2>Filtres</h2>
            <div className="filters-row">
              <div className="filter-group">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Rechercher par NIF ou contribuable..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="filter-group">
                <FaFilter />
                <select value={selectedTaxType} onChange={(e) => setSelectedTaxType(e.target.value)}>
                  <option value="all">Tous</option>
                  <option value="TVA">TVA</option>
                  <option value="IRSA">IRSA</option>
                  <option value="IS">IS</option>
                  <option value="IR">IR</option>
                </select>
              </div>
              <div className="filter-group">
                <FaCalendarAlt />
                <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
                  <option value="mensuel">Mensuel</option>
                  <option value="trimestriel">Trimestriel</option>
                  <option value="annuel">Annuel</option>
                </select>
              </div>
            </div>
            <div className="export-options">
              <button className="export-btn pdf">
                <FaFilePdf /> Exporter en PDF
              </button>
              <button className="export-btn excel">
                <FaFileExcel /> Exporter en Excel
              </button>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Contribuable</th>
                  <th>NIF</th>
                  <th>Type Impôt</th>
                  <th>Période</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Date Soumission</th>
                </tr>
              </thead>
              <tbody>
                {declarationsData.map(declaration => (
                  <tr key={declaration.id}>
                    <td><strong>{declaration.contribuable}</strong></td>
                    <td>{declaration.nif}</td>
                    <td>{declaration.typeImpot}</td>
                    <td>{declaration.periode}</td>
                    <td>{declaration.montant.toLocaleString('fr-FR')} Ar</td>
                    <td>
                      <span className={`status ${declaration.status.toLowerCase()}`}>
                        {declaration.status}
                      </span>
                    </td>
                    <td>{new Date(declaration.dateSoumission).toLocaleDateString('fr-FR')}</td>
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
          <h2>🧾 Reçus & Justificatifs</h2>
          <div className="filters-section">
            <h2>Filtres</h2>
            <div className="filters-row">
              <div className="filter-group">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Rechercher par référence, NIF ou contribuable..."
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
            </div>
          </div>
          <div className="table-container">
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
                      <span className={`tax-type ${receipt.typeImpot?.toLowerCase().replace(' ', '-') || ''}`}>
                        {receipt.typeImpot || 'N/A'}
                      </span>
                    </td>
                    <td>{receipt.montant.toLocaleString('fr-FR')} Ar</td>
                    <td>{receipt.dateCreation}</td>
                    <td>
                      <button
                        onClick={() => downloadReceipt(receipt)}
                        className="action-btn"
                      >
                        <FaFileDownload /> Télécharger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Rapport;