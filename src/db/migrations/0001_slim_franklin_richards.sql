ALTER TABLE `aix_runs_detail` ADD CONSTRAINT `aix_runs_detail_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `asnmap_results` ADD CONSTRAINT `asnmap_results_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cdncheck_results` ADD CONSTRAINT `cdncheck_results_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cvemap_results` ADD CONSTRAINT `cvemap_results_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dnsx_records` ADD CONSTRAINT `dnsx_records_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `httpx_results` ADD CONSTRAINT `httpx_results_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `katana_endpoints` ADD CONSTRAINT `katana_endpoints_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `naabu_open_ports` ADD CONSTRAINT `naabu_open_ports_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `nuclei_findings` ADD CONSTRAINT `nuclei_findings_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `openrisk_scores` ADD CONSTRAINT `openrisk_scores_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `run_artifacts` ADD CONSTRAINT `run_artifacts_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `run_inputs` ADD CONSTRAINT `run_inputs_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `run_stream_chunks` ADD CONSTRAINT `run_stream_chunks_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `shuffledns_subdomains` ADD CONSTRAINT `shuffledns_subdomains_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `wappalyzer_fingerprints` ADD CONSTRAINT `wappalyzer_fingerprints_run_id_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_aix_run` ON `aix_runs_detail` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_asnmap_run` ON `asnmap_results` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_asnmap_input` ON `asnmap_results` (`input`);--> statement-breakpoint
CREATE INDEX `idx_asnmap_asn` ON `asnmap_results` (`as_number`);--> statement-breakpoint
CREATE INDEX `idx_cdncheck_run` ON `cdncheck_results` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_cdncheck_input` ON `cdncheck_results` (`input`);--> statement-breakpoint
CREATE INDEX `idx_cvemap_run` ON `cvemap_results` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_cvemap_cve` ON `cvemap_results` (`cve_id`);--> statement-breakpoint
CREATE INDEX `idx_cvemap_severity` ON `cvemap_results` (`severity`);--> statement-breakpoint
CREATE INDEX `idx_dnsx_run` ON `dnsx_records` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_dnsx_qname` ON `dnsx_records` (`qname`);--> statement-breakpoint
CREATE INDEX `idx_dnsx_qtype` ON `dnsx_records` (`qtype`);--> statement-breakpoint
CREATE INDEX `idx_httpx_run` ON `httpx_results` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_httpx_host` ON `httpx_results` (`host`);--> statement-breakpoint
CREATE INDEX `idx_httpx_url` ON `httpx_results` (`url`);--> statement-breakpoint
CREATE INDEX `idx_httpx_status` ON `httpx_results` (`status_code`);--> statement-breakpoint
CREATE INDEX `idx_katana_run` ON `katana_endpoints` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_katana_url` ON `katana_endpoints` (`url`);--> statement-breakpoint
CREATE INDEX `idx_katana_status` ON `katana_endpoints` (`status_code`);--> statement-breakpoint
CREATE INDEX `idx_naabu_run` ON `naabu_open_ports` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_naabu_host` ON `naabu_open_ports` (`host`);--> statement-breakpoint
CREATE INDEX `idx_naabu_ip` ON `naabu_open_ports` (`ip`);--> statement-breakpoint
CREATE INDEX `idx_naabu_port` ON `naabu_open_ports` (`port`);--> statement-breakpoint
CREATE INDEX `idx_nuclei_run` ON `nuclei_findings` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_nuclei_host` ON `nuclei_findings` (`host`);--> statement-breakpoint
CREATE INDEX `idx_nuclei_severity` ON `nuclei_findings` (`severity`);--> statement-breakpoint
CREATE INDEX `idx_nuclei_template` ON `nuclei_findings` (`template_id`);--> statement-breakpoint
CREATE INDEX `idx_openrisk_run` ON `openrisk_scores` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_artifacts_run` ON `run_artifacts` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_inputs_run` ON `run_inputs` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_rschunks_run` ON `run_stream_chunks` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_rschunks_run_seq` ON `run_stream_chunks` (`run_id`,`seq`);--> statement-breakpoint
CREATE INDEX `idx_runs_status` ON `runs` (`status`);--> statement-breakpoint
CREATE INDEX `idx_runs_started_at` ON `runs` (`started_at`);--> statement-breakpoint
CREATE INDEX `idx_shuffledns_run` ON `shuffledns_subdomains` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_shuffledns_domain` ON `shuffledns_subdomains` (`domain`);--> statement-breakpoint
CREATE INDEX `idx_shuffledns_subdomain` ON `shuffledns_subdomains` (`subdomain`);--> statement-breakpoint
CREATE INDEX `idx_wappalyzer_run` ON `wappalyzer_fingerprints` (`run_id`);--> statement-breakpoint
CREATE INDEX `idx_wappalyzer_url` ON `wappalyzer_fingerprints` (`url`);--> statement-breakpoint
CREATE INDEX `idx_wappalyzer_tech` ON `wappalyzer_fingerprints` (`technology`);