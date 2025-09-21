# Makefile for Windows (PowerShell or CMD)

SHELL := cmd
NPM   := npm

.PHONY: help install dev build preview clean

help:
	@echo install ^| dev ^| build ^| preview ^| clean

install:
	$(NPM) install

dev:
	$(NPM) run dev

build:
	$(NPM) run build

preview:
	$(NPM) run preview

clean:
	@if exist node_modules rmdir /s /q node_modules
	@if exist dist rmdir /s /q dist
