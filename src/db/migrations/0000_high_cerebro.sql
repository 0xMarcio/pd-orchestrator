CREATE TABLE `aix_runs_detail` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`prompt` longtext,
	`model` varchar(128),
	`provider` varchar(128),
	`response` longtext,
	`tokens_used` int,
	`raw` json,
	CONSTRAINT `aix_runs_detail_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `asnmap_results` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`timestamp` datetime,
	`input` varchar(512),
	`as_number` varchar(64),
	`as_name` varchar(512),
	`as_country` varchar(64),
	`as_ranges` json,
	`raw` json,
	CONSTRAINT `asnmap_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cdncheck_results` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`input` varchar(512),
	`kind` enum('cdn','cloud','waf'),
	`provider` varchar(256),
	`matched` boolean,
	`raw` json,
	CONSTRAINT `cdncheck_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cvemap_results` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`query` text,
	`cve_id` varchar(64),
	`severity` varchar(64),
	`cvss` decimal(3,1),
	`affected_products` json,
	`references` json,
	`raw` json,
	CONSTRAINT `cvemap_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dnsx_records` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`qname` varchar(512),
	`qtype` varchar(32),
	`rcode` varchar(32),
	`answers` json,
	`asn` json,
	`cdn` varchar(128),
	`raw` json,
	CONSTRAINT `dnsx_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `httpx_results` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`input` varchar(1024) NOT NULL,
	`url` text,
	`host` varchar(512),
	`scheme` varchar(32),
	`ip` varchar(128),
	`port` int,
	`status_code` int,
	`title` text,
	`content_type` varchar(256),
	`content_length` int,
	`webserver` varchar(256),
	`method` varchar(16),
	`tech` json,
	`cdn` varchar(128),
	`asn` varchar(128),
	`jarm` varchar(128),
	`tls_subject` json,
	`tls_issuer` json,
	`dns_names` json,
	`favicon_mmh3` varchar(64),
	`body_hash` json,
	`header_hash` varchar(128),
	`response_time_ms` int,
	`words` int,
	`lines` int,
	`redirect_chain` json,
	`websocket` boolean,
	`http2` boolean,
	`pipeline` boolean,
	`vhost` boolean,
	`screenshot_path` varchar(2048),
	`raw` json,
	CONSTRAINT `httpx_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `katana_endpoints` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`url` text,
	`source_url` text,
	`depth` int,
	`method` varchar(16),
	`status_code` int,
	`content_type` varchar(256),
	`tech` json,
	`xhr` json,
	`forms` json,
	`out_of_scope` boolean,
	`raw` json,
	CONSTRAINT `katana_endpoints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `naabu_open_ports` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`host` varchar(512),
	`ip` varchar(128),
	`port` int,
	`proto` varchar(16),
	`naabu_source` enum('active','passive'),
	`scan_type` varchar(64),
	`raw` json,
	CONSTRAINT `naabu_open_ports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `nuclei_findings` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`template_id` varchar(256),
	`template_name` varchar(512),
	`severity` varchar(64),
	`matched_at` text,
	`host` varchar(512),
	`ip` varchar(128),
	`port` int,
	`tags` json,
	`cwe` json,
	`cvss` json,
	`references` json,
	`raw` json,
	CONSTRAINT `nuclei_findings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `openrisk_scores` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`inputs` json,
	`risk_score` int,
	`summary` longtext,
	`raw` json,
	CONSTRAINT `openrisk_scores_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `run_artifacts` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`kind` enum('file','jsonl','screenshot','report','other') NOT NULL,
	`name` varchar(512) NOT NULL,
	`path` varchar(2048) NOT NULL,
	`bytes` int NOT NULL DEFAULT 0,
	`sha256` char(64) NOT NULL,
	`meta` json,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `run_artifacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `run_inputs` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`kind` enum('text','file','list','stdin') NOT NULL,
	`value_text` longtext,
	`path` varchar(2048),
	`sha256` char(64),
	`meta` json,
	CONSTRAINT `run_inputs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `run_stream_chunks` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`seq` bigint NOT NULL,
	`stream` enum('stdout','stderr') NOT NULL,
	`data` longtext NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `run_stream_chunks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `runs` (
	`id` char(26) NOT NULL,
	`tool` enum('httpx','katana','naabu','dnsx','shuffledns','asnmap','cdncheck','wappalyzer','nuclei','cvemap','aix','openrisk') NOT NULL,
	`command` text NOT NULL,
	`args_json` json NOT NULL,
	`stdin_mode` enum('none','pipe','file') NOT NULL DEFAULT 'none',
	`stdin_bytes` int NOT NULL DEFAULT 0,
	`workdir` varchar(1024) NOT NULL,
	`status` enum('queued','running','completed','failed','killed') NOT NULL DEFAULT 'queued',
	`exit_code` int,
	`started_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`finished_at` datetime,
	`binary_path` varchar(1024) NOT NULL,
	`binary_version` varchar(1024),
	`error_msg` text,
	`created_by` varchar(255),
	`tags` json DEFAULT ('null'),
	CONSTRAINT `runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shuffledns_subdomains` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`domain` varchar(512),
	`subdomain` varchar(512),
	`ip` varchar(128),
	`mode` enum('bruteforce','resolve','filter'),
	`wildcard_detected` boolean,
	`raw` json,
	CONSTRAINT `shuffledns_subdomains_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `wappalyzer_fingerprints` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`run_id` char(26) NOT NULL,
	`url` text,
	`technology` varchar(256),
	`version` varchar(128),
	`category` varchar(256),
	`source` enum('httpx','katana','direct'),
	`raw` json,
	CONSTRAINT `wappalyzer_fingerprints_id` PRIMARY KEY(`id`)
);
