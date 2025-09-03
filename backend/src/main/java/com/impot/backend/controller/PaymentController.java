package com.impot.backend.controller;

import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.service.PaymentService;
import com.impot.backend.repository.UserRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.layout.borders.Border;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);
    private final PaymentService paymentService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public PaymentController(PaymentService paymentService, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.paymentService = paymentService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ENDPOINT PRINCIPAL: Récupérer les paiements d'un utilisateur
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserPayments(@PathVariable Long userId,
                                           @RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching payments for user: {}", userId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }

            String token = authHeader.substring(7);
            User requestingUser = userRepository.findByToken(token)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur non authentifié"));

            // Vérifier que l'utilisateur demande ses propres paiements ou est admin
            if (!requestingUser.getId().equals(userId) && !requestingUser.isAdmin()) {
                logger.warn("User {} attempted to access payments for user {}", requestingUser.getId(), userId);
                return ResponseEntity.status(403).body(new Response("Accès non autorisé", false));
            }

            // Vérifier que l'utilisateur cible existe
            User targetUser = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur cible non trouvé"));

            List<Payment> payments = paymentService.getUserPayments(userId);
            
            logger.info("Found {} payments for user {}", payments.size(), userId);
            
            return ResponseEntity.ok(new Response("Paiements récupérés avec succès", true, payments));
        } catch (IllegalArgumentException e) {
            logger.error("Validation error fetching user payments for userId {}: {}", userId, e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("Unexpected error fetching user payments for userId {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(500).body(new Response("Erreur interne du serveur", false));
        }
    }

    @PostMapping("/{paymentId}/process")
    public ResponseEntity<?> processPayment(@PathVariable String paymentId,
                                           @RequestHeader(value = "Authorization", required = false) String authHeader,
                                           @RequestBody Map<String, String> requestBody) {
        logger.info("Processing payment: {}", paymentId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }

            String token = authHeader.substring(7);
            User user = userRepository.findByToken(token)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur non authentifié"));

            String password = requestBody.get("password");
            if (password == null || password.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(new Response("Mot de passe requis", false));
            }

            if (!passwordEncoder.matches(password, user.getPassword())) {
                return ResponseEntity.badRequest().body(new Response("Mot de passe incorrect", false));
            }

            // Vérifier que le paiement existe
            Payment existingPayment = paymentService.getPaymentById(paymentId);
            if (existingPayment == null) {
                return ResponseEntity.badRequest().body(new Response("Paiement non trouvé", false));
            }

            // Vérifier que le paiement appartient à l'utilisateur
            if (!existingPayment.getUser().getId().equals(user.getId())) {
                return ResponseEntity.status(403).body(new Response("Paiement non autorisé", false));
            }

            // Vérifier que le statut est correct
            if (!"en_attente".equals(existingPayment.getStatus())) {
                return ResponseEntity.badRequest().body(new Response("Le paiement n'est pas en attente", false));
            }

            // Vérifier le solde avant le traitement
            if (user.getBalance() < existingPayment.getPaymentAmount()) {
                return ResponseEntity.badRequest().body(new Response("Solde insuffisant", false));
            }

            Payment payment = paymentService.processPayment(paymentId);

            Map<String, Object> paymentResponse = new HashMap<>();
            paymentResponse.put("id", payment.getId());
            paymentResponse.put("typeImpot", payment.getTypeImpot());
            paymentResponse.put("paymentAmount", payment.getPaymentAmount());
            paymentResponse.put("status", payment.getStatus());
            paymentResponse.put("dateCreation", payment.getDateCreation());
            paymentResponse.put("dateValidation", payment.getDateValidation());
            
            if (payment.getDeclaration() != null) {
                Map<String, Object> declarationData = new HashMap<>();
                declarationData.put("id", payment.getDeclaration().getId());
                declarationData.put("dueDate", payment.getDeclaration().getDeadlineDate());
                paymentResponse.put("declaration", declarationData);
            }

            return ResponseEntity.ok(new Response("Paiement traité avec succès", true, paymentResponse));
        } catch (IllegalArgumentException e) {
            logger.error("Payment processing error for {}: {}", paymentId, e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("Unexpected error processing payment {}: {}", paymentId, e.getMessage(), e);
            return ResponseEntity.status(500).body(new Response("Erreur lors du traitement du paiement", false));
        }
    }

    @GetMapping("/{paymentId}/invoice")
    public ResponseEntity<?> getPaymentInvoice(@PathVariable String paymentId,
                                              @RequestHeader("Authorization") String authHeader) {
        logger.info("Generating invoice for payment: {}", paymentId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            
            String token = authHeader.substring(7);
            User requestingUser = userRepository.findByToken(token)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur non authentifié"));

            Payment payment = paymentService.getPaymentById(paymentId);
            
            // Vérifier que l'utilisateur peut accéder à cette facture
            if (!payment.getUser().getId().equals(requestingUser.getId()) && !requestingUser.isAdmin()) {
                throw new IllegalArgumentException("Accès non autorisé à cette facture");
            }
            
            byte[] pdfBytes = generateInvoicePDF(payment);
            ByteArrayResource resource = new ByteArrayResource(pdfBytes);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Facture_" + paymentId + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .contentLength(pdfBytes.length)
                    .body(resource);
        } catch (IllegalArgumentException e) {
            logger.error("Invoice generation validation error for paymentId {}: {}", paymentId, e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("Failed to generate invoice for paymentId: {}: {}", paymentId, e.getMessage(), e);
            return ResponseEntity.status(500).body(new Response("Erreur lors de la génération de la facture", false));
        }
    }

    private byte[] generateInvoicePDF(Payment payment) {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);
            
            // Titre de la facture
            document.add(new Paragraph("FACTURE DE PAIEMENT")
                    .setFontSize(20)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(20));

            // Informations du client et de la facture
            float[] infoColumnWidths = {1, 1};
            Table invoiceInfoTable = new Table(UnitValue.createPointArray(infoColumnWidths));
            invoiceInfoTable.setWidth(UnitValue.createPercentValue(100));
            
            User user = payment.getUser();
            
            // Construction du nom complet avec vérification des valeurs nulles
            String nom = user.getNom() != null ? user.getNom().trim() : "";
            String prenoms = user.getPrenoms() != null ? user.getPrenoms().trim() : "";
            String fullName = "";
            
            if (!nom.isEmpty() && !prenoms.isEmpty()) {
                fullName = nom + " " + prenoms;
            } else if (!nom.isEmpty()) {
                fullName = nom;
            } else if (!prenoms.isEmpty()) {
                fullName = prenoms;
            } else {
                fullName = "Client inconnu";
            }
            
            Cell clientCell = new Cell()
                    .setBorder(Border.NO_BORDER)
                    .setPadding(10);
            clientCell.add(new Paragraph("FACTURE POUR:").setBold().setFontSize(10));
            clientCell.add(new Paragraph(fullName).setBold().setFontSize(12));
            clientCell.add(new Paragraph("NIF: " + (user.getNif() != null ? user.getNif() : "N/A")).setFontSize(10));
            clientCell.add(new Paragraph("Email: " + (user.getEmail() != null ? user.getEmail() : "N/A")).setFontSize(10));
            clientCell.add(new Paragraph("Téléphone: " + (user.getTelephone() != null ? user.getTelephone() : "N/A")).setFontSize(10));
            
            Cell invoiceCell = new Cell()
                    .setBorder(Border.NO_BORDER)
                    .setPadding(10)
                    .setTextAlignment(TextAlignment.RIGHT);
            invoiceCell.add(new Paragraph("DÉTAILS FACTURE").setBold().setFontSize(10));
            invoiceCell.add(new Paragraph("Numéro: " + payment.getId()).setFontSize(10));
            invoiceCell.add(new Paragraph("Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))).setFontSize(10));
            invoiceCell.add(new Paragraph("Référence: " + (payment.getReference() != null ? payment.getReference() : payment.getId())).setFontSize(10));
            
            invoiceInfoTable.addCell(clientCell);
            invoiceInfoTable.addCell(invoiceCell);
            document.add(invoiceInfoTable);
            
            document.add(new Paragraph("\n"));

            // Titre du tableau des détails
            document.add(new Paragraph("DÉTAILS DU PAIEMENT")
                    .setFontSize(16)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10));

            // Tableau des détails du paiement
            float[] columnWidths = {3, 2};
            Table table = new Table(UnitValue.createPointArray(columnWidths));
            table.setWidth(UnitValue.createPercentValue(100));
            
            // En-têtes du tableau
            Cell headerCell1 = new Cell()
                    .add(new Paragraph("DESCRIPTION").setBold().setFontColor(ColorConstants.WHITE))
                    .setBackgroundColor(ColorConstants.DARK_GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setPadding(10);
            Cell headerCell2 = new Cell()
                    .add(new Paragraph("VALEUR").setBold().setFontColor(ColorConstants.WHITE))
                    .setBackgroundColor(ColorConstants.DARK_GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setPadding(10);
            
            table.addHeaderCell(headerCell1);
            table.addHeaderCell(headerCell2);
            
            // Lignes du tableau
            addTableRow(table, "Type d'impôt", payment.getTypeImpot());
            addTableRow(table, "Montant", String.format("%.2f Ar", payment.getPaymentAmount()));
            
            // Mode de paiement basé sur le type d'impôt
            String modePaiement = "Système intégré";
            switch (payment.getTypeImpot()) {
                case "TVA":
                    modePaiement = "Mobile Money";
                    break;
                case "IRSA":
                    modePaiement = "Banque";
                    break;
                case "IS":
                    modePaiement = "Espèces";
                    break;
                case "IR":
                    modePaiement = "Virement";
                    break;
            }
            addTableRow(table, "Mode de paiement", modePaiement);
            
            addTableRow(table, "Date de création", payment.getDateCreation().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")));
            addTableRow(table, "Date de validation", payment.getDateValidation() != null ? 
                payment.getDateValidation().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) : "En attente");
            addTableRow(table, "Statut", getStatusInFrench(payment.getStatus()));
            
            if (payment.getDeclaration() != null) {
                addTableRow(table, "Numéro de déclaration", payment.getDeclaration().getId().toString());
                addTableRow(table, "Contribuable", payment.getDeclaration().getContribuable() != null ? 
                    payment.getDeclaration().getContribuable() : fullName);
            }
            
            document.add(table);
            
            document.add(new Paragraph("\n"));

            // Section de validation si le paiement est confirmé
            if ("confirme".equals(payment.getStatus())) {
                Table validationTable = new Table(1);
                validationTable.setWidth(UnitValue.createPercentValue(100));
                
                Cell validationCell = new Cell()
                        .setBorder(Border.NO_BORDER)
                        .setBackgroundColor(ColorConstants.GREEN)
                        .setPadding(15)
                        .setTextAlignment(TextAlignment.CENTER);
                        
                validationCell.add(new Paragraph("✓ PAIEMENT VALIDÉ")
                        .setFontSize(16)
                        .setBold()
                        .setFontColor(ColorConstants.WHITE));
                validationCell.add(new Paragraph("Ce paiement a été confirmé et traité avec succès")
                        .setFontSize(10)
                        .setFontColor(ColorConstants.WHITE));
                
                validationTable.addCell(validationCell);
                document.add(validationTable);
            } else if ("en_attente".equals(payment.getStatus())) {
                Table pendingTable = new Table(1);
                pendingTable.setWidth(UnitValue.createPercentValue(100));
                
                Cell pendingCell = new Cell()
                        .setBorder(Border.NO_BORDER)
                        .setBackgroundColor(ColorConstants.ORANGE)
                        .setPadding(15)
                        .setTextAlignment(TextAlignment.CENTER);
                        
                pendingCell.add(new Paragraph("⏳ PAIEMENT EN ATTENTE")
                        .setFontSize(16)
                        .setBold()
                        .setFontColor(ColorConstants.WHITE));
                pendingCell.add(new Paragraph("Ce paiement est en cours de traitement")
                        .setFontSize(10)
                        .setFontColor(ColorConstants.WHITE));
                
                pendingTable.addCell(pendingCell);
                document.add(pendingTable);
            }
            
            document.add(new Paragraph("\n"));

            // Pied de page
            document.add(new Paragraph("REMERCIEMENTS")
                    .setFontSize(14)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(5));
            document.add(new Paragraph("Merci pour votre paiement. Veuillez conserver cette facture pour vos archives.")
                    .setFontSize(10)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setItalic());
            
            document.add(new Paragraph("\n"));
            document.add(new Paragraph("Document généré automatiquement le " + 
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")))
                    .setFontSize(8)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setFontColor(ColorConstants.GRAY));

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            logger.error("Error generating PDF for paymentId: {}: {}", payment.getId(), e.getMessage(), e);
            throw new RuntimeException("Failed to generate PDF invoice", e);
        }
    }

    private void addTableRow(Table table, String label, String value) {
        Cell labelCell = new Cell()
                .add(new Paragraph(label).setBold())
                .setPadding(8)
                .setBorder(Border.NO_BORDER)
                .setBackgroundColor(ColorConstants.LIGHT_GRAY);
        
        Cell valueCell = new Cell()
                .add(new Paragraph(value != null ? value : "N/A"))
                .setPadding(8)
                .setBorder(Border.NO_BORDER)
                .setTextAlignment(TextAlignment.RIGHT);
        
        table.addCell(labelCell);
        table.addCell(valueCell);
    }

    private String getStatusInFrench(String status) {
        switch (status) {
            case "confirme":
                return "Confirmé";
            case "en_attente":
                return "En attente";
            case "echec":
                return "Échoué";
            case "rejetee":
                return "Rejeté";
            default:
                return status;
        }
    }

    @Data
    static class Response {
        private final String message;
        private final boolean success;
        private Object data;

        public Response(String message, boolean success) {
            this.message = message;
            this.success = success;
        }

        public Response(String message, boolean success, Object data) {
            this.message = message;
            this.success = success;
            this.data = data;
        }
    }
}