package com.financialrag.document.service;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
public class PdfService {

    @Value("${document.upload.path}")
    private String uploadPath;

    @Value("${document.chunk.size}")
    private int chunkSize;

    @Value("${document.chunk.overlap}")
    private int chunkOverlap;

    public String saveFile(MultipartFile file) throws IOException {
        Path uploadDir = Paths.get(uploadPath);
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }

        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadDir.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        return fileName;
    }

    public String extractText(String fileName) throws IOException {
        Path filePath = Paths.get(uploadPath).resolve(fileName);
        File file = filePath.toFile();

        if (fileName.toLowerCase().endsWith(".pdf")) {
            return extractTextFromPdf(file);
        } else if (fileName.toLowerCase().endsWith(".txt")) {
            return Files.readString(filePath);
        } else {
            throw new RuntimeException("Unsupported file type");
        }
    }

    private String extractTextFromPdf(File file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    public List<String> chunkText(String text) {
        List<String> chunks = new ArrayList<>();

        // Clean the text
        text = text.replaceAll("\\s+", " ").trim();

        String[] words = text.split(" ");
        StringBuilder currentChunk = new StringBuilder();
        int wordCount = 0;

        for (String word : words) {
            currentChunk.append(word).append(" ");
            wordCount++;

            if (wordCount >= chunkSize) {
                chunks.add(currentChunk.toString().trim());

                // Create overlap by keeping last 'overlap' words
                String[] currentWords = currentChunk.toString().trim().split(" ");
                currentChunk = new StringBuilder();

                int startIndex = Math.max(0, currentWords.length - chunkOverlap);
                for (int i = startIndex; i < currentWords.length; i++) {
                    currentChunk.append(currentWords[i]).append(" ");
                }

                wordCount = chunkOverlap;
            }
        }


        if (currentChunk.length() > 0) {
            chunks.add(currentChunk.toString().trim());
        }

        return chunks;
    }

    public void deleteFile(String fileName) {
        try {
            Path filePath = Paths.get(uploadPath).resolve(fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            log.error("Error deleting file: {}", e.getMessage());
        }
    }
}