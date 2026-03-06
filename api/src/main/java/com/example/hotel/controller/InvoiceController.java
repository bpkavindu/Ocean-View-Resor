package com.example.hotel.controller;

import com.example.hotel.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping(path = "/{reservationNumber}")
    public ResponseEntity<byte[]> getInvoice(@PathVariable String reservationNumber){
        byte[] pdf = invoiceService.generateInvoicePdf(reservationNumber);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=invoice-"+reservationNumber+".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
