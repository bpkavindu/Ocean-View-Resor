package com.example.hotel.service;

import com.example.hotel.model.Reservation;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final ReservationService reservationService;

    public byte[] generateInvoicePdf(String reservationNumber){
        java.util.Optional<Reservation> opt = reservationService.findByReservationNumber(reservationNumber);
        if(opt.isEmpty()) throw new IllegalArgumentException("Reservation not found");
        Reservation r = opt.get();

        try(PDDocument doc = new PDDocument(); ByteArrayOutputStream baos = new ByteArrayOutputStream()){
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            try(PDPageContentStream cs = new PDPageContentStream(doc, page)){
                cs.beginText();
                cs.setFont(PDType1Font.HELVETICA_BOLD, 18);
                cs.newLineAtOffset(50, 750);
                cs.showText("Ocean View Resort - Invoice");
                cs.endText();

                cs.beginText();
                cs.setFont(PDType1Font.HELVETICA, 12);
                cs.newLineAtOffset(50, 720);
                cs.showText("Reservation: " + r.getReservationNumber());
                cs.newLineAtOffset(0, -15);
                cs.showText("Guest: " + r.getGuestName());
                cs.newLineAtOffset(0, -15);
                cs.showText("Room Type: " + r.getRoomType());
                cs.newLineAtOffset(0, -15);
                long nights = java.time.Duration.between(r.getCheckIn().atStartOfDay(), r.getCheckOut().atStartOfDay()).toDays();
                cs.showText("Nights: " + nights);
                cs.newLineAtOffset(0, -15);
                long rate = r.getRoomPrice() != null ? r.getRoomPrice() : (r.getRoomType().equals("Single") ? 5000L : r.getRoomType().equals("Double") ? 8000L : 12000L);
                cs.showText("Rate (LKR): " + rate);
                cs.newLineAtOffset(0, -15);
                cs.showText("Total (LKR): " + (nights*rate));
                cs.endText();
            }
            doc.save(baos);
            return baos.toByteArray();
        }catch(Exception ex){
            throw new RuntimeException("Failed to generate PDF", ex);
        }
    }
}
