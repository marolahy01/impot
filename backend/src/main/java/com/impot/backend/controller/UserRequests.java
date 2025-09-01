package com.impot.backend.controller;

public class UserRequests {

    public static class UpdateUserRequest {
        private String nif;
        private String nom;
        private String prenoms;
        private String email;
        private String telephone;
        private String statut;

        // Getters
        public String getNif() {
            return nif;
        }

        public String getNom() {
            return nom;
        }

        public String getPrenoms() {
            return prenoms;
        }

        public String getEmail() {
            return email;
        }

        public String getTelephone() {
            return telephone;
        }

        public String getStatut() {
            return statut;
        }

        // Setters
        public void setNif(String nif) {
            this.nif = nif;
        }

        public void setNom(String nom) {
            this.nom = nom;
        }

        public void setPrenoms(String prenoms) {
            this.prenoms = prenoms;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public void setTelephone(String telephone) {
            this.telephone = telephone;
        }

        public void setStatut(String statut) {
            this.statut = statut;
        }
    }

    public static class UpdateBalanceRequest {
        private double amount;
        private String action;

        // Getters
        public double getAmount() {
            return amount;
        }

        public String getAction() {
            return action;
        }

        // Setters
        public void setAmount(double amount) {
            this.amount = amount;
        }

        public void setAction(String action) {
            this.action = action;
        }
    }
}