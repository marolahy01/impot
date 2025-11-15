import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  FileText, 
  Receipt, 
  FileDown, 
  TrendingUp, 
  DollarSign, 
  Activity, 
  X, 
  RefreshCw, 
  AlertCircle, 
} from 'lucide-react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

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

  // Fonction améliorée pour récupérer le token
  const getAuthToken = () => {
    const tokens = [
      localStorage.getItem('token'),
      localStorage.getItem('adminToken'),
      localStorage.getItem('authToken')
    ];
    
    for (let token of tokens) {
      if (token && token.trim() !== '') {
        console.log('🔑 Token trouvé:', token.substring(0, 20) + '...');
        return token;
      }
    }
    
    console.error('❌ Aucun token trouvé dans localStorage');
    return null;
  };

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = getAuthToken();
      if (!token) {
        throw new Error('Token d\'authentification manquant. Veuillez vous reconnecter.');
      }

      console.log('📊 Fetching payment stats from:', `${API_URL}/api/admin/payments/stats`);
      
      const response = await axios.get(`${API_URL}/api/admin/payments/stats`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      });

      console.log('✅ Stats response:', response.data);

      if (response.data && response.data.success && response.data.data) {
        const stats = response.data.data;
        
        const normalizedStats = {
          confirmed: stats.confirmed || 0,
          pending: stats.pending || 0,
          failed: stats.failed || 0,
          totalAmount: stats.totalAmount || 0,
          confirmedAmount: stats.confirmedAmount || 0,
          pendingAmount: stats.pendingAmount || 0,
          totalBalance: stats.totalBalance || 0,
          activeUsers: stats.activeUsers || 0,
          recettes: {
            tva: stats.recettes?.tva || 0,
            irsa: stats.recettes?.irsa || 0,
            is: stats.recettes?.is || 0,
            ir: stats.recettes?.ir || 0
          },
          evolution: stats.evolution || [98, 105, 112, 108, 125, 132]
        };

        setReportData(normalizedStats);
        console.log('✅ Report data normalized:', normalizedStats);
      } else {
        throw new Error('Format de données invalide de l\'API');
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement des statistiques:', err);
      
      let errorMsg = 'Erreur lors du chargement des statistiques';
      
      if (err.response?.status === 403) {
        errorMsg = 'Accès refusé. Vous devez être administrateur pour accéder aux statistiques.';
      } else if (err.response?.status === 401) {
        errorMsg = 'Session expirée. Veuillez vous reconnecter.';
      } else if (err.message.includes('Token')) {
        errorMsg = err.message;
      } else {
        errorMsg = err.response?.data?.message || err.message || errorMsg;
      }
      
      setError(errorMsg);
      
      // Définir des données par défaut
      setReportData({
        confirmed: 0,
        pending: 0,
        failed: 0,
        totalAmount: 0,
        confirmedAmount: 0,
        pendingAmount: 0,
        totalBalance: 0,
        activeUsers: 0,
        recettes: { tva: 0, irsa: 0, is: 0, ir: 0 },
        evolution: [98, 105, 112, 108, 125, 132]
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDeclarations = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = getAuthToken();
      if (!token) {
        throw new Error('Token d\'authentification manquant');
      }

      const params = new URLSearchParams();
      params.append('status', selectedTaxType !== 'all' ? selectedTaxType : 'all');
      params.append('typeImpot', selectedTaxType !== 'all' ? selectedTaxType : 'all');
      params.append('periode', selectedPeriod !== 'mensuel' ? selectedPeriod : 'all');
      params.append('search', searchTerm || '');

      console.log('📋 Fetching declarations with params:', Object.fromEntries(params));

      const response = await axios.get(
        `${API_URL}/api/declarations/admin/list?${params.toString()}`,
        {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );

      console.log('✅ Declarations response:', response.data);

      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        const normalizedData = response.data.data.map(declaration => ({
          id: declaration.id || 0,
          contribuable: declaration.contribuable || 'N/A',
          nif: declaration.nif || 'N/A',
          typeImpot: declaration.typeImpot || 'N/A',
          periode: declaration.periode || 'N/A',
          montant: Number(declaration.montant) || 0,
          status: declaration.status || 'Inconnu',
          dateSoumission: declaration.dateSoumission || new Date().toISOString()
        }));
        setDeclarationsData(normalizedData);
        console.log('✅ Declarations normalized:', normalizedData.length, 'records');
      } else {
        setDeclarationsData([]);
        console.warn('⚠️ No declarations data received');
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement des déclarations:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Erreur lors du chargement des déclarations';
      setError(errorMsg);
      setDeclarationsData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceipts = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = getAuthToken();
      if (!token) {
        throw new Error('Token d\'authentification manquant');
      }

      const params = new URLSearchParams();
      params.append('status', selectedTaxType !== 'all' ? selectedTaxType : 'all');
      params.append('search', searchTerm || '');
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      console.log('🧾 Fetching receipts with params:', Object.fromEntries(params));

      const response = await axios.get(
        `${API_URL}/api/payments?${params.toString()}`,
        {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );

      console.log('✅ Receipts response:', response.data);

      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        const normalizedData = response.data.data.map(receipt => ({
          id: receipt.id || '',
          reference: receipt.reference || receipt.id || 'N/A',
          nif: receipt.nif || receipt.user?.nif || 'N/A',
          contribuable: receipt.contribuable || 
                       (receipt.user ? `${receipt.user.nom || ''} ${receipt.user.prenoms || ''}`.trim() : 'N/A'),
          typeImpot: receipt.typeImpot || 'N/A',
          montant: Number(receipt.paymentAmount) || Number(receipt.montant) || 0,
          dateCreation: receipt.dateCreation ? 
            new Date(receipt.dateCreation).toLocaleDateString('fr-FR') : 'N/A',
          status: receipt.status || 'Inconnu'
        }));
        setReceiptsData(normalizedData);
        console.log('✅ Receipts normalized:', normalizedData.length, 'records');
      } else {
        setReceiptsData([]);
        console.warn('⚠️ No receipts data received');
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement des reçus:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Erreur lors du chargement des reçus';
      setError(errorMsg);
      setReceiptsData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      if (activeTab === 'financial') {
        await fetchReportData();
      } else if (activeTab === 'declarations') {
        await fetchDeclarations();
      } else if (activeTab === 'receipts') {
        await fetchReceipts();
      }
    };
    loadData();
  }, [activeTab, selectedPeriod, selectedTaxType, startDate, endDate, searchTerm]);

  const exportDeclarationsToPDF = () => {
    try {
      console.log('📄 Début export PDF...');
      const doc = new jsPDF();
      
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('Rapport des Déclarations', 14, 20);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 14, 28);
      
      const tableData = declarationsData.map(declaration => [
        declaration.contribuable,
        declaration.nif,
        declaration.typeImpot,
        declaration.periode,
        `${declaration.montant.toLocaleString('fr-FR')} Ar`,
        declaration.status,
        new Date(declaration.dateSoumission).toLocaleDateString('fr-FR')
      ]);

      doc.autoTable({
        startY: 35,
        head: [['Contribuable', 'NIF', 'Type', 'Période', 'Montant', 'Statut', 'Date']],
        body: tableData,
        theme: 'grid',
        headStyles: { 
          fillColor: [102, 126, 234],
          fontSize: 9,
          fontStyle: 'bold',
          halign: 'center'
        },
        bodyStyles: { 
          fontSize: 8,
          halign: 'left'
        },
        alternateRowStyles: { 
          fillColor: [248, 250, 252] 
        },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 25 },
          2: { cellWidth: 20 },
          3: { cellWidth: 25 },
          4: { cellWidth: 30, halign: 'right' },
          5: { cellWidth: 25 },
          6: { cellWidth: 25 }
        },
        margin: { top: 35, bottom: 20 }
      });

      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} sur ${pageCount}`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      doc.save(`declarations_${new Date().toISOString().split('T')[0]}.pdf`);
      console.log('✅ PDF exporté avec succès');
    } catch (err) {
      console.error('❌ Erreur export PDF:', err);
      setError('Erreur lors de l\'export PDF: ' + err.message);
    }
  };

  const exportDeclarationsToExcel = () => {
    try {
      console.log('📊 Début export Excel...');
      
      const worksheetData = declarationsData.map(declaration => ({
        'Contribuable': declaration.contribuable,
        'NIF': declaration.nif,
        'Type d\'Impôt': declaration.typeImpot,
        'Période': declaration.periode,
        'Montant (Ar)': declaration.montant,
        'Statut': declaration.status,
        'Date de Soumission': new Date(declaration.dateSoumission).toLocaleDateString('fr-FR')
      }));

      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
      
      const colWidths = [
        { wch: 30 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 18 }
      ];
      worksheet['!cols'] = colWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Déclarations');

      XLSX.writeFile(workbook, `declarations_${new Date().toISOString().split('T')[0]}.xlsx`);
      console.log('✅ Excel exporté avec succès');
    } catch (err) {
      console.error('❌ Erreur export Excel:', err);
      setError('Erreur lors de l\'export Excel: ' + err.message);
    }
  };

  const downloadReceipt = async (receipt) => {
    try {
      console.log('📥 Téléchargement du reçu:', receipt.id);
      
      const token = getAuthToken();
      if (!token) {
        throw new Error('Token manquant');
      }

      const response = await axios.get(
        `${API_URL}/api/payments/${receipt.id}/invoice`,
        {
          headers: { 
            'Authorization': `Bearer ${token}`
          },
          responseType: 'blob',
          timeout: 15000
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu_${receipt.reference}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      link.remove();
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Reçu téléchargé avec succès');
    } catch (err) {
      console.error('❌ Erreur téléchargement reçu:', err);
      setError('Erreur lors du téléchargement du reçu: ' + (err.response?.data?.message || err.message));
    }
  };

  const refreshData = async () => {
    await Promise.all([
      fetchReportData(),
      fetchDeclarations(),
      fetchReceipts()
    ]);
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower.includes('confirmé') || statusLower.includes('validé') || 
        statusLower.includes('confirme') || statusLower.includes('validee') ||
        statusLower.includes('payee')) return '#10b981';
    if (statusLower.includes('attente') || statusLower.includes('pending') ||
        statusLower.includes('en_attente')) return '#f59e0b';
    if (statusLower.includes('rejeté') || statusLower.includes('échoué') ||
        statusLower.includes('rejetee') || statusLower.includes('echec')) return '#ef4444';
    return '#64748b';
  };

  const getTaxTypeColor = (type) => {
    switch (type?.toUpperCase()) {
      case 'TVA': return '#667eea';
      case 'IRSA': return '#764ba2';
      case 'IS': return '#06b6d4';
      case 'IR': return '#10b981';
      default: return '#64748b';
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, color, subtitle }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        borderTop: `3px solid ${color}`,
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>{title}</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>{value}</p>
          {subtitle && <p style={{ fontSize: '11px', color: '#64748b' }}>{subtitle}</p>}
          {trend && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '12px', color: '#10b981' }}>
              <TrendingUp size={14} />
              <span>+{trend}% vs mois dernier</span>
            </div>
          )}
        </div>
        <div style={{ background: `${color}20`, borderRadius: '8px', padding: '10px' }}>
          <Icon style={{ color }} size={24} />
        </div>
      </div>
    </motion.div>
  );

  const BarChart = ({ data, labels, colors }) => {
    const max = Math.max(...data, 1);
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '200px', gap: '12px' }}>
        {data.map((value, index) => (
          <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
            <div style={{ position: 'relative', width: '100%', height: '150px', background: '#f1f5f9', borderRadius: '6px', overflow: 'hidden', display: 'flex', alignItems: 'flex-end' }}>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(value / max) * 100}%` }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                style={{
                  background: colors[index],
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                {value > 0 && (value / 1000000).toFixed(1)}M
              </motion.div>
            </div>
            <span style={{ marginTop: '8px', fontSize: '12px', color: '#64748b' }}>{labels[index]}</span>
          </div>
        ))}
      </div>
    );
  };

  const PieChart = ({ data, labels, colors }) => {
    const total = data.reduce((a, b) => a + b, 0) || 1;
    let currentAngle = 0;

    return (
      <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
        <svg viewBox="0 0 200 200" style={{ width: '150px', height: '150px' }}>
          {data.map((value, index) => {
            const percentage = (value / total) * 100;
            const angle = (percentage / 100) * 360;
            const startAngle = currentAngle;
            currentAngle += angle;

            const x1 = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
            const y1 = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
            const x2 = 100 + 80 * Math.cos((currentAngle - 90) * Math.PI / 180);
            const y2 = 100 + 80 * Math.sin((currentAngle - 90) * Math.PI / 180);
            const largeArc = angle > 180 ? 1 : 0;

            return (
              <motion.path
                key={index}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
                fill={colors[index]}
              />
            );
          })}
          <circle cx="100" cy="100" r="50" fill="white" />
        </svg>
        <div>
          {labels.map((label, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ width: '12px', height: '12px', background: colors[index], borderRadius: '2px' }}></span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>{label}: {((data[index] / total) * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const LineChart = ({ data, labels }) => {
    const max = Math.max(...data, 1);
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - ((value / max) * 80);
      return `${x},${y}`;
    }).join(' ');

    return (
      <div style={{ position: 'relative', height: '200px' }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#667eea" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#667eea" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.polygon
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            points={`0,100 ${points} 100,100`}
            fill="url(#lineGradient)"
          />
          <motion.polyline
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            points={points}
            fill="none"
            stroke="#667eea"
            strokeWidth="0.5"
          />
          {data.map((value, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - ((value / max) * 80);
            return (
              <motion.circle
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: 0.8 + index * 0.1 }}
                cx={x}
                cy={y}
                r="1"
                fill="#667eea"
              />
            );
          })}
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '8px', paddingRight: '20px' }}>
          {labels.map((label, index) => (
            <span key={index} style={{ fontSize: '11px', color: '#64748b' }}>{label}</span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '20px' }}>
      {loading && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
            <RefreshCw size={32} color="white" />
          </motion.div>
        </div>
      )}

      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>Rapports & Statistiques</h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '5px 0 0 0' }}>Vue d'ensemble des déclarations, paiements et statistiques financières</p>
          </div>
          <button 
            onClick={refreshData} 
            disabled={loading}
            style={{
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: 'bold',
              opacity: loading ? 0.6 : 1
            }}
          >
            <RefreshCw size={18} />
            Actualiser
          </button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '8px',
            padding: '15px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <AlertCircle size={18} color="#dc2626" />
          <span style={{ color: '#991b1b', fontSize: '14px', flex: 1 }}>{error}</span>
          <button 
            onClick={() => setError(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
          >
            <X size={16} color="#dc2626" />
          </button>
        </motion.div>
      )}

      <div style={{ display: 'flex', gap: '12px', marginBottom: '30px', borderBottom: '1px solid #e2e8f0' }}>
        {['financial', 'declarations', 'receipts'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 20px',
              border: 'none',
              background: activeTab === tab ? '#667eea' : 'transparent',
              color: activeTab === tab ? 'white' : '#64748b',
              cursor: 'pointer',
              borderRadius: '8px 8px 0 0',
              fontSize: '14px',
              fontWeight: activeTab === tab ? 'bold' : 'normal',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {tab === 'financial' && <BarChart3 size={18} />}
            {tab === 'declarations' && <FileText size={18} />}
            {tab === 'receipts' && <Receipt size={18} />}
            {tab === 'financial' && 'Statistiques Financières'}
            {tab === 'declarations' && 'Déclarations'}
            {tab === 'receipts' && 'Reçus'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'financial' && reportData && (
          <motion.div
            key="financial"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>Vue d'Ensemble Financière</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '30px' }}>
              <StatCard
                title="Recettes Totales"
                value={`${((reportData.confirmedAmount || reportData.totalAmount || 0) / 1000000).toFixed(1)}M Ar`}
                icon={DollarSign}
                color="#10b981"
              />
              <StatCard
                title="Paiements Confirmés"
                value={reportData.confirmed?.toLocaleString() || '0'}
                icon={Receipt}
                subtitle={`${reportData.pending || 0} en attente`}
                color="#a855f7"
              />
              <StatCard
                title="Déclarations"
                value={(reportData.confirmed + reportData.pending + reportData.failed).toLocaleString()}
                icon={FileText}
                subtitle={`${reportData.confirmed} confirmées`}
                color="#3b82f6"
              />
              <StatCard
                title="Taux de Confirmation"
                value={`${(reportData.confirmed / (reportData.confirmed + reportData.pending + reportData.failed) * 100 || 0).toFixed(1)}%`}
                icon={Activity}
                color="#f59e0b"
              />
            </div>

            <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '30px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>Filtres et Période</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>Période</label>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px' }}
                  >
                    <option value="mensuel">Mensuel</option>
                    <option value="trimestriel">Trimestriel</option>
                    <option value="annuel">Annuel</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>Type d'Impôt</label>
                  <select
                    value={selectedTaxType}
                    onChange={(e) => setSelectedTaxType(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px' }}
                  >
                    <option value="all">Tous les types</option>
                    <option value="TVA">TVA</option>
                    <option value="IRSA">IRSA</option>
                    <option value="IS">IS</option>
                    <option value="IR">IR</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
              <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>Répartition des Paiements</h3>
                <PieChart
                  data={[
                    reportData.confirmed || 0,
                    reportData.pending || 0,
                    reportData.failed || 0
                  ]}
                  labels={['Confirmés', 'En Attente', 'Rejetés']}
                  colors={['#10b981', '#f59e0b', '#ef4444']}
                />
              </div>

              <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>Recettes par Type d'Impôt</h3>
                <BarChart
                  data={[
                    reportData.recettes?.tva || 0,
                    reportData.recettes?.irsa || 0,
                    reportData.recettes?.is || 0,
                    reportData.recettes?.ir || 0
                  ]}
                  labels={['TVA', 'IRSA', 'IS', 'IR']}
                  colors={['#667eea', '#764ba2', '#06b6d4', '#10b981']}
                />
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginTop: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>Évolution des Recettes</h3>
              <LineChart
                data={reportData.evolution || [98, 105, 112, 108, 125, 132]}
                labels={['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin']}
              />
            </div>
          </motion.div>
        )}

        {activeTab === 'declarations' && (
          <motion.div
            key="declarations"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>Gestion des Déclarations</h2>

            <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px' }}>Filtres de Recherche</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '15px' }}>
                <input
                  type="text"
                  placeholder="Rechercher par NIF ou contribuable..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px' }}
                />
                <select
                  value={selectedTaxType}
                  onChange={(e) => setSelectedTaxType(e.target.value)}
                  style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px' }}
                >
                  <option value="all">Tous</option>
                  <option value="TVA">TVA</option>
                  <option value="IRSA">IRSA</option>
                  <option value="IS">IS</option>
                  <option value="IR">IR</option>
                </select>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '14px' }}
                >
                  <option value="mensuel">Mensuel</option>
                  <option value="trimestriel">Trimestriel</option>
                  <option value="annuel">Annuel</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={exportDeclarationsToExcel}
                  disabled={declarationsData.length === 0}
                  style={{
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '6px',
                    cursor: declarationsData.length === 0 ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    opacity: declarationsData.length === 0 ? 0.5 : 1
                  }}
                >
                  <FileDown size={16} />
                  Exporter en Excel
                </button>
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Contribuable</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>NIF</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Type d'Impôt</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Période</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Montant</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Statut</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Date Soumission</th>
                  </tr>
                </thead>
                <tbody>
                  {declarationsData.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '14px' }}>
                        Aucune déclaration trouvée
                      </td>
                    </tr>
                  ) : (
                    declarationsData.map((declaration, idx) => (
                      <motion.tr
                        key={declaration.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2, delay: idx * 0.05 }}
                        style={{ borderBottom: '1px solid #f1f5f9' }}
                      >
                        <td style={{ padding: '12px', fontSize: '13px', fontWeight: '500' }}>{declaration.contribuable}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{declaration.nif}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>
                          <span style={{
                            backgroundColor: `${getTaxTypeColor(declaration.typeImpot)}20`,
                            color: getTaxTypeColor(declaration.typeImpot),
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {declaration.typeImpot}
                          </span>
                        </td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{declaration.periode}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{declaration.montant.toLocaleString('fr-FR')} Ar</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>
                          <span style={{
                            backgroundColor: `${getStatusColor(declaration.status)}20`,
                            color: getStatusColor(declaration.status),
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {declaration.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{new Date(declaration.dateSoumission).toLocaleDateString('fr-FR')}</td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'receipts' && (
          <motion.div
            key="receipts"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>Gestion des Reçus</h2>

            <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Référence</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>NIF</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Contribuable</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Type Paiement</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Montant</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {receiptsData.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: '#64748b', fontSize: '14px' }}>
                        Aucun reçu trouvé
                      </td>
                    </tr>
                  ) : (
                    receiptsData.map((receipt, idx) => (
                      <motion.tr
                        key={receipt.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2, delay: idx * 0.05 }}
                        style={{ borderBottom: '1px solid #f1f5f9' }}
                      >
                        <td style={{ padding: '12px', fontSize: '13px', fontWeight: '500' }}>{receipt.reference}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{receipt.nif}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{receipt.contribuable}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>
                          <span style={{
                            backgroundColor: `${getTaxTypeColor(receipt.typeImpot)}20`,
                            color: getTaxTypeColor(receipt.typeImpot),
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {receipt.typeImpot}
                          </span>
                        </td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{receipt.montant.toLocaleString('fr-FR')} Ar</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>{receipt.dateCreation}</td>
                        <td style={{ padding: '12px', fontSize: '13px' }}>
                          <button
                            onClick={() => downloadReceipt(receipt)}
                            style={{
                              background: '#667eea',
                              color: 'white',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}
                            title="Télécharger le reçu PDF"
                          >
                            <FileDown size={14} />
                            PDF
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Rapport;