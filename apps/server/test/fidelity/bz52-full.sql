-- PROVENANCE: reference-generated bugzilla-5.2 commit 276673a seed-bz52.pl
-- Generated with mariadb-dump from the pinned docker-compose.bz52.yml reference.
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;
/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.6.28-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: bugs
-- ------------------------------------------------------
-- Server version	10.6.28-MariaDB-ubu2204

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attach_data`
--

DROP TABLE IF EXISTS `attach_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `attach_data` (
  `id` mediumint(9) NOT NULL,
  `thedata` longblob NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_attach_data_id_attachments_attach_id` FOREIGN KEY (`id`) REFERENCES `attachments` (`attach_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci MAX_ROWS=100000 AVG_ROW_LENGTH=1000000 ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attach_data`
--

LOCK TABLES `attach_data` WRITE;
/*!40000 ALTER TABLE `attach_data` DISABLE KEYS */;
INSERT INTO `attach_data` VALUES (1,0x2D2D2D20610A2B2B2B20620A);
/*!40000 ALTER TABLE `attach_data` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attachments`
--

DROP TABLE IF EXISTS `attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `attachments` (
  `attach_id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `bug_id` mediumint(9) NOT NULL,
  `creation_ts` datetime NOT NULL,
  `modification_time` datetime NOT NULL,
  `description` tinytext NOT NULL,
  `mimetype` tinytext NOT NULL,
  `ispatch` tinyint(4) NOT NULL DEFAULT 0,
  `filename` varchar(255) NOT NULL,
  `submitter_id` mediumint(9) NOT NULL,
  `isobsolete` tinyint(4) NOT NULL DEFAULT 0,
  `isprivate` tinyint(4) NOT NULL DEFAULT 0,
  PRIMARY KEY (`attach_id`),
  KEY `attachments_bug_id_idx` (`bug_id`),
  KEY `attachments_creation_ts_idx` (`creation_ts`),
  KEY `attachments_modification_time_idx` (`modification_time`),
  KEY `attachments_submitter_id_idx` (`submitter_id`,`bug_id`),
  CONSTRAINT `fk_attachments_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_attachments_submitter_id_profiles_userid` FOREIGN KEY (`submitter_id`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attachments`
--

LOCK TABLES `attachments` WRITE;
/*!40000 ALTER TABLE `attachments` DISABLE KEYS */;
INSERT INTO `attachments` VALUES (1,2,'2026-11-20 07:41:54','2026-11-20 07:41:54','seed patch','text/plain',1,'seed.patch',3,0,0);
/*!40000 ALTER TABLE `attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_log`
--

DROP TABLE IF EXISTS `audit_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_log` (
  `user_id` mediumint(9) DEFAULT NULL,
  `class` varchar(255) NOT NULL,
  `object_id` int(11) NOT NULL,
  `field` varchar(64) NOT NULL,
  `removed` mediumtext DEFAULT NULL,
  `added` mediumtext DEFAULT NULL,
  `at_time` datetime NOT NULL,
  KEY `audit_log_class_idx` (`class`,`at_time`),
  KEY `fk_audit_log_user_id_profiles_userid` (`user_id`),
  CONSTRAINT `fk_audit_log_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_log`
--

LOCK TABLES `audit_log` WRITE;
/*!40000 ALTER TABLE `audit_log` DISABLE KEYS */;
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',1,'__create__',NULL,'bug_id','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',2,'__create__',NULL,'short_desc','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',3,'__create__',NULL,'classification','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',4,'__create__',NULL,'product','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',5,'__create__',NULL,'version','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',6,'__create__',NULL,'rep_platform','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',7,'__create__',NULL,'bug_file_loc','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',8,'__create__',NULL,'op_sys','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',9,'__create__',NULL,'bug_status','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',10,'__create__',NULL,'status_whiteboard','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',11,'__create__',NULL,'keywords','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',12,'__create__',NULL,'resolution','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',13,'__create__',NULL,'bug_severity','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',14,'__create__',NULL,'priority','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',15,'__create__',NULL,'component','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',16,'__create__',NULL,'assigned_to','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',17,'__create__',NULL,'reporter','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',18,'__create__',NULL,'qa_contact','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',19,'__create__',NULL,'assigned_to_realname','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',20,'__create__',NULL,'reporter_realname','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',21,'__create__',NULL,'qa_contact_realname','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',22,'__create__',NULL,'cc','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',23,'__create__',NULL,'dependson','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',24,'__create__',NULL,'blocked','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',25,'__create__',NULL,'attachments.description','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',26,'__create__',NULL,'attachments.filename','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',27,'__create__',NULL,'attachments.mimetype','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',28,'__create__',NULL,'attachments.ispatch','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',29,'__create__',NULL,'attachments.isobsolete','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',30,'__create__',NULL,'attachments.isprivate','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',31,'__create__',NULL,'attachments.submitter','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',32,'__create__',NULL,'target_milestone','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',33,'__create__',NULL,'creation_ts','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',34,'__create__',NULL,'delta_ts','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',35,'__create__',NULL,'longdesc','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',36,'__create__',NULL,'longdescs.isprivate','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',37,'__create__',NULL,'longdescs.count','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',38,'__create__',NULL,'alias','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',39,'__create__',NULL,'everconfirmed','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',40,'__create__',NULL,'reporter_accessible','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',41,'__create__',NULL,'cclist_accessible','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',42,'__create__',NULL,'bug_group','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',43,'__create__',NULL,'estimated_time','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',44,'__create__',NULL,'remaining_time','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',45,'__create__',NULL,'deadline','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',46,'__create__',NULL,'commenter','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',47,'__create__',NULL,'flagtypes.name','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',48,'__create__',NULL,'requestees.login_name','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',49,'__create__',NULL,'setters.login_name','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',50,'__create__',NULL,'work_time','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',51,'__create__',NULL,'percentage_complete','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',52,'__create__',NULL,'content','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',53,'__create__',NULL,'attach_data.thedata','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',54,'__create__',NULL,'owner_idle_time','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',55,'__create__',NULL,'see_also','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',56,'__create__',NULL,'tag','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',57,'__create__',NULL,'last_visit_ts','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',58,'__create__',NULL,'comment_tag','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Field',59,'__create__',NULL,'days_elapsed','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Classification',1,'__create__',NULL,'Unclassified','2026-11-20 07:39:21');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',1,'__create__',NULL,'admin','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',2,'__create__',NULL,'tweakparams','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',3,'__create__',NULL,'editusers','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',4,'__create__',NULL,'creategroups','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',5,'__create__',NULL,'editclassifications','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',6,'__create__',NULL,'editcomponents','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',7,'__create__',NULL,'editkeywords','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',8,'__create__',NULL,'editbugs','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',9,'__create__',NULL,'canconfirm','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',10,'__create__',NULL,'bz_canusewhineatothers','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',11,'__create__',NULL,'bz_canusewhines','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',12,'__create__',NULL,'bz_sudoers','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',13,'__create__',NULL,'bz_sudo_protect','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Group',14,'__create__',NULL,'bz_quip_moderators','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::User',2,'__create__',NULL,'admin@bugzilla.test','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Product',1,'__create__',NULL,'TestProduct','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Version',1,'__create__',NULL,'unspecified','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Milestone',1,'__create__',NULL,'---','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::Component',1,'__create__',NULL,'TestComponent','2026-11-20 07:39:24');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::User',3,'__create__',NULL,'bz-admin@example.com','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::User',4,'__create__',NULL,'alice@example.com','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::User',5,'__create__',NULL,'bob@example.com','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (NULL,'Bugzilla::User',6,'__create__',NULL,'carol@example.com','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Group',15,'__create__',NULL,'fidelity-insiders','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Group',16,'__create__',NULL,'fidelity-nested','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Classification',2,'__create__',NULL,'Fidelity','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Product',2,'__create__',NULL,'Fidelity Product','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Version',2,'__create__',NULL,'1.0','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Milestone',2,'__create__',NULL,'---','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Component',2,'__create__',NULL,'Core','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Version',3,'__create__',NULL,'2.0-dev','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Milestone',3,'__create__',NULL,'M1','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',60,'__create__',NULL,'cf_fidelity_bugid','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',61,'__create__',NULL,'cf_fidelity_date','2026-11-20 07:40:06');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',62,'__create__',NULL,'cf_fidelity_datetime','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',63,'__create__',NULL,'cf_fidelity_integer','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',64,'__create__',NULL,'cf_fidelity_multi','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',65,'__create__',NULL,'cf_fidelity_select','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',66,'__create__',NULL,'cf_fidelity_text','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Field',67,'__create__',NULL,'cf_fidelity_textarea','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::Keyword',1,'__create__',NULL,'seeded','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::FlagType',1,'__create__',NULL,'seed-review','2026-11-20 07:40:07');
INSERT INTO `audit_log` VALUES (3,'Bugzilla::FlagType',2,'__create__',NULL,'seed-blocking','2026-11-20 07:40:07');
/*!40000 ALTER TABLE `audit_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_cf_fidelity_multi`
--

DROP TABLE IF EXISTS `bug_cf_fidelity_multi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_cf_fidelity_multi` (
  `bug_id` mediumint(9) NOT NULL,
  `value` varchar(64) NOT NULL,
  UNIQUE KEY `bug_cf_fidelity_multi_bug_id_idx` (`bug_id`,`value`),
  KEY `fk_bug_cf_fidelity_multi_value_cf_fidelity_multi_value` (`value`),
  CONSTRAINT `fk_bug_cf_fidelity_multi_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bug_cf_fidelity_multi_value_cf_fidelity_multi_value` FOREIGN KEY (`value`) REFERENCES `cf_fidelity_multi` (`value`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_cf_fidelity_multi`
--

LOCK TABLES `bug_cf_fidelity_multi` WRITE;
/*!40000 ALTER TABLE `bug_cf_fidelity_multi` DISABLE KEYS */;
/*!40000 ALTER TABLE `bug_cf_fidelity_multi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_group_map`
--

DROP TABLE IF EXISTS `bug_group_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_group_map` (
  `bug_id` mediumint(9) NOT NULL,
  `group_id` mediumint(9) NOT NULL,
  UNIQUE KEY `bug_group_map_bug_id_idx` (`bug_id`,`group_id`),
  KEY `bug_group_map_group_id_idx` (`group_id`),
  CONSTRAINT `fk_bug_group_map_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bug_group_map_group_id_groups_id` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_group_map`
--

LOCK TABLES `bug_group_map` WRITE;
/*!40000 ALTER TABLE `bug_group_map` DISABLE KEYS */;
INSERT INTO `bug_group_map` VALUES (1,15);
INSERT INTO `bug_group_map` VALUES (2,15);
INSERT INTO `bug_group_map` VALUES (3,15);
/*!40000 ALTER TABLE `bug_group_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_see_also`
--

DROP TABLE IF EXISTS `bug_see_also`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_see_also` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `bug_id` mediumint(9) NOT NULL,
  `value` varchar(255) NOT NULL,
  `class` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `bug_see_also_bug_id_idx` (`bug_id`,`value`),
  CONSTRAINT `fk_bug_see_also_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_see_also`
--

LOCK TABLES `bug_see_also` WRITE;
/*!40000 ALTER TABLE `bug_see_also` DISABLE KEYS */;
INSERT INTO `bug_see_also` VALUES (1,1,'https://bugs.example.com/show_bug.cgi?id=99','Bugzilla::BugUrl::Bugzilla');
/*!40000 ALTER TABLE `bug_see_also` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_severity`
--

DROP TABLE IF EXISTS `bug_severity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_severity` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bug_severity_value_idx` (`value`),
  KEY `bug_severity_sortkey_idx` (`sortkey`,`value`),
  KEY `bug_severity_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_severity`
--

LOCK TABLES `bug_severity` WRITE;
/*!40000 ALTER TABLE `bug_severity` DISABLE KEYS */;
INSERT INTO `bug_severity` VALUES (1,'blocker',100,1,NULL);
INSERT INTO `bug_severity` VALUES (2,'critical',200,1,NULL);
INSERT INTO `bug_severity` VALUES (3,'major',300,1,NULL);
INSERT INTO `bug_severity` VALUES (4,'normal',400,1,NULL);
INSERT INTO `bug_severity` VALUES (5,'minor',500,1,NULL);
INSERT INTO `bug_severity` VALUES (6,'trivial',600,1,NULL);
INSERT INTO `bug_severity` VALUES (7,'enhancement',700,1,NULL);
/*!40000 ALTER TABLE `bug_severity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_status`
--

DROP TABLE IF EXISTS `bug_status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_status` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  `is_open` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bug_status_value_idx` (`value`),
  KEY `bug_status_sortkey_idx` (`sortkey`,`value`),
  KEY `bug_status_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_status`
--

LOCK TABLES `bug_status` WRITE;
/*!40000 ALTER TABLE `bug_status` DISABLE KEYS */;
INSERT INTO `bug_status` VALUES (1,'UNCONFIRMED',100,1,NULL,1);
INSERT INTO `bug_status` VALUES (2,'CONFIRMED',200,1,NULL,1);
INSERT INTO `bug_status` VALUES (3,'IN_PROGRESS',300,1,NULL,1);
INSERT INTO `bug_status` VALUES (4,'RESOLVED',400,1,NULL,0);
INSERT INTO `bug_status` VALUES (5,'VERIFIED',500,1,NULL,0);
/*!40000 ALTER TABLE `bug_status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_tag`
--

DROP TABLE IF EXISTS `bug_tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_tag` (
  `bug_id` mediumint(9) NOT NULL,
  `tag_id` mediumint(9) NOT NULL,
  UNIQUE KEY `bug_tag_bug_id_idx` (`bug_id`,`tag_id`),
  KEY `fk_bug_tag_tag_id_tag_id` (`tag_id`),
  CONSTRAINT `fk_bug_tag_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bug_tag_tag_id_tag_id` FOREIGN KEY (`tag_id`) REFERENCES `tag` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_tag`
--

LOCK TABLES `bug_tag` WRITE;
/*!40000 ALTER TABLE `bug_tag` DISABLE KEYS */;
/*!40000 ALTER TABLE `bug_tag` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bug_user_last_visit`
--

DROP TABLE IF EXISTS `bug_user_last_visit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bug_user_last_visit` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` mediumint(9) NOT NULL,
  `bug_id` mediumint(9) NOT NULL,
  `last_visit_ts` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `bug_user_last_visit_idx` (`user_id`,`bug_id`),
  KEY `bug_user_last_visit_last_visit_ts_idx` (`last_visit_ts`),
  KEY `fk_bug_user_last_visit_bug_id_bugs_bug_id` (`bug_id`),
  CONSTRAINT `fk_bug_user_last_visit_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bug_user_last_visit_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bug_user_last_visit`
--

LOCK TABLES `bug_user_last_visit` WRITE;
/*!40000 ALTER TABLE `bug_user_last_visit` DISABLE KEYS */;
INSERT INTO `bug_user_last_visit` VALUES (4,4,1,'2020-06-20 09:00:00');
INSERT INTO `bug_user_last_visit` VALUES (5,5,1,'2020-06-21 10:00:00');
/*!40000 ALTER TABLE `bug_user_last_visit` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bugs`
--

DROP TABLE IF EXISTS `bugs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bugs` (
  `bug_id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `assigned_to` mediumint(9) NOT NULL,
  `bug_file_loc` mediumtext NOT NULL DEFAULT '',
  `bug_severity` varchar(64) NOT NULL,
  `bug_status` varchar(64) NOT NULL,
  `creation_ts` datetime DEFAULT NULL,
  `delta_ts` datetime NOT NULL,
  `short_desc` varchar(255) NOT NULL,
  `op_sys` varchar(64) NOT NULL,
  `priority` varchar(64) NOT NULL,
  `product_id` smallint(6) NOT NULL,
  `rep_platform` varchar(64) NOT NULL,
  `reporter` mediumint(9) NOT NULL,
  `version` varchar(64) NOT NULL,
  `component_id` mediumint(9) NOT NULL,
  `resolution` varchar(64) NOT NULL DEFAULT '',
  `target_milestone` varchar(64) NOT NULL DEFAULT '---',
  `qa_contact` mediumint(9) DEFAULT NULL,
  `status_whiteboard` mediumtext NOT NULL DEFAULT '',
  `lastdiffed` datetime DEFAULT NULL,
  `everconfirmed` tinyint(4) NOT NULL,
  `reporter_accessible` tinyint(4) NOT NULL DEFAULT 1,
  `cclist_accessible` tinyint(4) NOT NULL DEFAULT 1,
  `estimated_time` decimal(7,2) NOT NULL DEFAULT 0.00,
  `remaining_time` decimal(7,2) NOT NULL DEFAULT 0.00,
  `deadline` datetime DEFAULT NULL,
  `cf_fidelity_bugid` mediumint(9) DEFAULT NULL,
  `cf_fidelity_date` date DEFAULT NULL,
  `cf_fidelity_datetime` datetime DEFAULT NULL,
  `cf_fidelity_integer` int(11) NOT NULL DEFAULT 0,
  `cf_fidelity_select` varchar(64) NOT NULL DEFAULT '---',
  `cf_fidelity_text` varchar(255) NOT NULL DEFAULT '',
  `cf_fidelity_textarea` mediumtext NOT NULL DEFAULT '',
  PRIMARY KEY (`bug_id`),
  KEY `bugs_assigned_to_idx` (`assigned_to`),
  KEY `bugs_creation_ts_idx` (`creation_ts`),
  KEY `bugs_delta_ts_idx` (`delta_ts`),
  KEY `bugs_bug_severity_idx` (`bug_severity`),
  KEY `bugs_bug_status_idx` (`bug_status`),
  KEY `bugs_op_sys_idx` (`op_sys`),
  KEY `bugs_priority_idx` (`priority`),
  KEY `bugs_product_id_idx` (`product_id`),
  KEY `bugs_reporter_idx` (`reporter`),
  KEY `bugs_version_idx` (`version`),
  KEY `bugs_component_id_idx` (`component_id`),
  KEY `bugs_resolution_idx` (`resolution`),
  KEY `bugs_target_milestone_idx` (`target_milestone`),
  KEY `bugs_qa_contact_idx` (`qa_contact`),
  CONSTRAINT `fk_bugs_assigned_to_profiles_userid` FOREIGN KEY (`assigned_to`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_component_id_components_id` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_qa_contact_profiles_userid` FOREIGN KEY (`qa_contact`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_reporter_profiles_userid` FOREIGN KEY (`reporter`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bugs`
--

LOCK TABLES `bugs` WRITE;
/*!40000 ALTER TABLE `bugs` DISABLE KEYS */;
INSERT INTO `bugs` VALUES (1,3,'','major','CONFIRMED','2026-11-20 07:40:47','2026-11-20 07:42:51','Seed crash on start','Linux','High',2,'PC',3,'1.0',2,'','M1',NULL,'seed wb',NULL,1,1,1,3.50,1.75,'2020-06-30 00:00:00',NULL,NULL,NULL,0,'---','','');
INSERT INTO `bugs` VALUES (2,3,'','normal','IN_PROGRESS','2026-11-20 07:40:47','2026-11-20 07:40:47','Seed slow query','All','Normal',2,'All',3,'2.0-dev',2,'','---',NULL,'',NULL,1,1,1,1.00,1.00,NULL,NULL,NULL,NULL,0,'---','','');
INSERT INTO `bugs` VALUES (3,3,'','normal','RESOLVED','2026-11-20 07:40:47','2026-11-20 07:40:47','Seed duplicate of seed bug 1','All','Normal',2,'All',3,'1.0',2,'DUPLICATE','---',NULL,'',NULL,1,1,1,0.00,0.00,NULL,NULL,NULL,NULL,0,'---','','');
/*!40000 ALTER TABLE `bugs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bugs_activity`
--

DROP TABLE IF EXISTS `bugs_activity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bugs_activity` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `bug_id` mediumint(9) NOT NULL,
  `attach_id` mediumint(9) DEFAULT NULL,
  `who` mediumint(9) NOT NULL,
  `bug_when` datetime NOT NULL,
  `fieldid` mediumint(9) NOT NULL,
  `added` varchar(255) DEFAULT NULL,
  `removed` varchar(255) DEFAULT NULL,
  `comment_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bugs_activity_bug_id_idx` (`bug_id`),
  KEY `bugs_activity_who_idx` (`who`),
  KEY `bugs_activity_bug_when_idx` (`bug_when`),
  KEY `bugs_activity_fieldid_idx` (`fieldid`),
  KEY `bugs_activity_added_idx` (`added`),
  KEY `bugs_activity_removed_idx` (`removed`),
  KEY `fk_bugs_activity_comment_id_longdescs_comment_id` (`comment_id`),
  KEY `fk_bugs_activity_attach_id_attachments_attach_id` (`attach_id`),
  CONSTRAINT `fk_bugs_activity_attach_id_attachments_attach_id` FOREIGN KEY (`attach_id`) REFERENCES `attachments` (`attach_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_activity_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_activity_comment_id_longdescs_comment_id` FOREIGN KEY (`comment_id`) REFERENCES `longdescs` (`comment_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_activity_fieldid_fielddefs_id` FOREIGN KEY (`fieldid`) REFERENCES `fielddefs` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_bugs_activity_who_profiles_userid` FOREIGN KEY (`who`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bugs_activity`
--

LOCK TABLES `bugs_activity` WRITE;
/*!40000 ALTER TABLE `bugs_activity` DISABLE KEYS */;
INSERT INTO `bugs_activity` VALUES (1,1,NULL,3,'2026-11-20 07:40:47',50,'1.50','',NULL);
INSERT INTO `bugs_activity` VALUES (2,1,NULL,3,'2026-11-20 07:40:47',50,'0.25','',NULL);
INSERT INTO `bugs_activity` VALUES (3,1,NULL,3,'2026-11-20 07:40:47',55,'https://bugs.example.com/show_bug.cgi?id=99','',NULL);
INSERT INTO `bugs_activity` VALUES (4,1,NULL,3,'2026-11-20 07:40:47',44,'1.75','3.50',NULL);
INSERT INTO `bugs_activity` VALUES (5,3,NULL,3,'2026-11-20 07:40:47',9,'RESOLVED','CONFIRMED',NULL);
INSERT INTO `bugs_activity` VALUES (6,3,NULL,3,'2026-11-20 07:40:47',12,'DUPLICATE','',NULL);
INSERT INTO `bugs_activity` VALUES (7,1,NULL,3,'2026-11-20 07:41:43',11,'seeded','',NULL);
INSERT INTO `bugs_activity` VALUES (8,1,NULL,3,'2026-11-20 07:42:51',47,'seed-blocking+','',NULL);
/*!40000 ALTER TABLE `bugs_activity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bugs_aliases`
--

DROP TABLE IF EXISTS `bugs_aliases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bugs_aliases` (
  `alias` varchar(40) NOT NULL,
  `bug_id` mediumint(9) DEFAULT NULL,
  UNIQUE KEY `bugs_aliases_alias_idx` (`alias`),
  KEY `bugs_aliases_bug_id_idx` (`bug_id`),
  CONSTRAINT `fk_bugs_aliases_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bugs_aliases`
--

LOCK TABLES `bugs_aliases` WRITE;
/*!40000 ALTER TABLE `bugs_aliases` DISABLE KEYS */;
INSERT INTO `bugs_aliases` VALUES ('seed-1',1);
/*!40000 ALTER TABLE `bugs_aliases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bugs_fulltext`
--

DROP TABLE IF EXISTS `bugs_fulltext`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bugs_fulltext` (
  `bug_id` mediumint(9) NOT NULL,
  `short_desc` varchar(255) NOT NULL,
  `comments` mediumtext DEFAULT NULL,
  `comments_noprivate` mediumtext DEFAULT NULL,
  PRIMARY KEY (`bug_id`),
  FULLTEXT KEY `bugs_fulltext_short_desc_idx` (`short_desc`),
  FULLTEXT KEY `bugs_fulltext_comments_idx` (`comments`),
  FULLTEXT KEY `bugs_fulltext_comments_noprivate_idx` (`comments_noprivate`),
  CONSTRAINT `fk_bugs_fulltext_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bugs_fulltext`
--

LOCK TABLES `bugs_fulltext` WRITE;
/*!40000 ALTER TABLE `bugs_fulltext` DISABLE KEYS */;
INSERT INTO `bugs_fulltext` VALUES (1,'Seed crash on start','description of seed bug 1\ninsider work note\ntime-tracking note\n','description of seed bug 1\ntime-tracking note\n');
INSERT INTO `bugs_fulltext` VALUES (2,'Seed slow query','description of seed bug 2','description of seed bug 2');
INSERT INTO `bugs_fulltext` VALUES (3,'Seed duplicate of seed bug 1','description of seed bug 3\n','description of seed bug 3\n');
/*!40000 ALTER TABLE `bugs_fulltext` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bz_schema`
--

DROP TABLE IF EXISTS `bz_schema`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bz_schema` (
  `schema_data` longblob NOT NULL,
  `version` decimal(3,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bz_schema`
--

LOCK TABLES `bz_schema` WRITE;
/*!40000 ALTER TABLE `bz_schema` DISABLE KEYS */;
INSERT INTO `bz_schema` VALUES (0x2456415231203D207B0A20202020202020202020276174746163685F6461746127203D3E207B0A2020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276174746163685F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276174746163686D656E7473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202774686564617461272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E47424C4F42270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276174746163686D656E747327203D3E207B0A2020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163685F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174696F6E5F7473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D6F64696669636174696F6E5F74696D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D696D6574797065272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202769737061746368272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202766696C656E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277375626D69747465725F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202769736F62736F6C657465272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202027697370726976617465272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163686D656E74735F6275675F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163686D656E74735F6372656174696F6E5F74735F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174696F6E5F7473270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163686D656E74735F6D6F64696669636174696F6E5F74696D655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D6F64696669636174696F6E5F74696D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163686D656E74735F7375626D69747465725F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277375626D69747465725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202761756469745F6C6F6727203D3E207B0A202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E2027534554204E554C4C272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027636C617373272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276F626A6563745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C64272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202772656D6F766564272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276164646564272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202761745F74696D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202761756469745F6C6F675F636C6173735F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636C617373272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202761745F74696D65270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F63665F666964656C6974795F6D756C746927203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202763665F666964656C6974795F6D756C7469272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F63665F666964656C6974795F6D756C74695F6275675F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F67726F75705F6D617027203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F67726F75705F6D61705F6275675F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F67726F75705F6D61705F67726F75705F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F7365655F616C736F27203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636C617373272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7365655F616C736F5F6275675F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F736576657269747927203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F73657665726974795F76616C75655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F73657665726974795F736F72746B65795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F73657665726974795F7669736962696C6974795F76616C75655F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F73746174757327203D3E207B0A20202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F6F70656E272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7374617475735F76616C75655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7374617475735F736F72746B65795F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7374617475735F7669736962696C6974795F76616C75655F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F74616727203D3E207B0A20202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020277461675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027746167272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7461675F6275675F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277461675F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020207D2C0A20202020202020202020276275675F757365725F6C6173745F766973697427203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6173745F76697369745F7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F757365725F6C6173745F76697369745F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F757365725F6C6173745F76697369745F6C6173745F76697369745F74735F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6173745F76697369745F7473270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276275677327203D3E207B0A20202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202761737369676E65645F746F272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020276275675F66696C655F6C6F63272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020276275675F7365766572697479272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020276275675F737461747573272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020276372656174696F6E5F7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202764656C74615F7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202773686F72745F64657363272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020276F705F737973272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277072696F72697479272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277265705F706C6174666F726D272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277265706F72746572272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202776657273696F6E272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027636F6D706F6E656E7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277265736F6C7574696F6E272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277461726765745F6D696C6573746F6E65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C272D2D2D5C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202771615F636F6E74616374272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277374617475735F7768697465626F617264272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020276C617374646966666564272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202765766572636F6E6669726D6564272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020277265706F727465725F61636365737369626C65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763636C6973745F61636365737369626C65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202027657374696D617465645F74696D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027646563696D616C28372C3229270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202772656D61696E696E675F74696D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027646563696D616C28372C3229270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202027646561646C696E65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F6275676964272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F64617465272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202744415445270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F6461746574696D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F696E7465676572272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F73656C656374272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C272D2D2D5C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F74657874272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F7465787461726561272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A2020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61737369676E65645F746F5F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202761737369676E65645F746F270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F6372656174696F6E5F74735F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174696F6E5F7473270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F64656C74615F74735F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202764656C74615F7473270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F6275675F73657665726974795F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7365766572697479270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F6275675F7374617475735F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F737461747573270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F6F705F7379735F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276F705F737973270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F7072696F726974795F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020277072696F72697479270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F70726F647563745F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F7265706F727465725F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020277265706F72746572270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F76657273696F6E5F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202776657273696F6E270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F636F6D706F6E656E745F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F7265736F6C7574696F6E5F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020277265736F6C7574696F6E270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F7461726765745F6D696C6573746F6E655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020277461726765745F6D696C6573746F6E65270A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027627567735F71615F636F6E746163745F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202771615F636F6E74616374270A202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020207D2C0A2020202020202020202027627567735F616374697669747927203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163685F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276174746163685F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276174746163686D656E7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7768656E272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C646964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276669656C6464656673272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276164646564272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772656D6F766564272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027636F6D6D656E745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276C6F6E676465736373272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61637469766974795F6275675F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61637469766974795F77686F5F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61637469766974795F6275675F7768656E5F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7768656E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61637469766974795F6669656C6469645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C646964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61637469766974795F61646465645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276164646564270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F61637469766974795F72656D6F7665645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772656D6F766564270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027627567735F616C696173657327203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027616C696173272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228343029270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F616C69617365735F6275675F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F616C69617365735F616C6961735F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027616C696173270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027627567735F66756C6C7465787427203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773686F72745F64657363272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E4754455854270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E74735F6E6F70726976617465272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E4754455854270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F66756C6C746578745F73686F72745F646573635F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773686F72745F64657363270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202746554C4C54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F66756C6C746578745F636F6D6D656E74735F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E7473270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202746554C4C54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027627567735F66756C6C746578745F636F6D6D656E74735F6E6F707269766174655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E74735F6E6F70726976617465270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202746554C4C54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027627A5F736368656D6127203D3E207B0A202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027736368656D615F64617461272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E47424C4F42270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202776657273696F6E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027646563696D616C28332C3229270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020207D2C0A202020202020202020202763617465676F72795F67726F75705F6D617027203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763617465676F72795F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20277365726965735F63617465676F72696573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763617465676F72795F67726F75705F6D61705F63617465676F72795F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763617465676F72795F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027636327203D3E207B0A2020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202777686F272C0A202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202763635F6275675F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202763635F77686F5F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202777686F270A20202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020207D2C0A202020202020202020202763665F666964656C6974795F6D756C746927203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F6D756C74695F736F72746B65795F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F6D756C74695F76616C75655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F6D756C74695F7669736962696C6974795F76616C75655F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202763665F666964656C6974795F73656C65637427203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F73656C6563745F7669736962696C6974795F76616C75655F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F73656C6563745F736F72746B65795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763665F666964656C6974795F73656C6563745F76616C75655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027636C617373696669636174696F6E7327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636C617373696669636174696F6E735F6E616D655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027636F6D706F6E656E745F636327203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027636F6D706F6E656E7473272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F63635F757365725F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027636F6D706F6E656E747327203D3E207B0A20202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202027696E697469616C6F776E6572272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202027696E697469616C7161636F6E74616374272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E2027534554204E554C4C272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E74735F70726F647563745F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E74735F6E616D655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027646570656E64656E6369657327203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027626C6F636B6564272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027646570656E64736F6E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027646570656E64656E636965735F626C6F636B65645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027626C6F636B6564272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027646570656E64736F6E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027646570656E64656E636965735F646570656E64736F6E5F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027646570656E64736F6E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276475706C69636174657327203D3E207B0A20202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202027647570655F6F66272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202764757065272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027656D61696C5F6275675F69676E6F726527203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027656D61696C5F6275675F69676E6F72655F757365725F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027656D61696C5F73657474696E6727203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772656C6174696F6E73686970272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276576656E74272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027656D61696C5F73657474696E675F757365725F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772656C6174696F6E73686970272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276576656E74270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276669656C645F7669736962696C69747927203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C645F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276669656C6464656673272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C75655F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C645F7669736962696C6974795F6669656C645F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C645F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C75655F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276669656C646465667327203D3E207B0A202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202774797065272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027637573746F6D272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E675F64657363272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276D61696C68656164272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276F62736F6C657465272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027656E7465725F627567272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276275676C697374272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F6669656C645F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276669656C6464656673272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C75655F6669656C645F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276669656C6464656673272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027726576657273655F64657363272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F6D616E6461746F7279272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F6E756D65726963272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C64646566735F6E616D655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C64646566735F736F72746B65795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C64646566735F76616C75655F6669656C645F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C75655F6669656C645F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C64646566735F69735F6D616E6461746F72795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F6D616E6461746F7279270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027666C61676578636C7573696F6E7327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027747970655F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027666C61677479706573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027636F6D706F6E656E7473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027666C61676578636C7573696F6E735F747970655F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027747970655F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027666C6167696E636C7573696F6E7327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027747970655F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027666C61677479706573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027636F6D706F6E656E7473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027666C6167696E636C7573696F6E735F747970655F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027747970655F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706F6E656E745F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027666C61677327203D3E207B0A2020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027747970655F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027666C61677479706573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027737461747573272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202763686172283129270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020276174746163685F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276174746163685F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276174746163686D656E7473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020276372656174696F6E5F64617465272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020276D6F64696669636174696F6E5F64617465272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020277365747465725F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020277265717565737465655F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202027666C6167735F6275675F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276174746163685F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027666C6167735F7365747465725F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020277365747465725F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027666C6167735F7265717565737465655F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020277265717565737465655F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027666C6167735F747970655F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027747970655F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020207D2C0A2020202020202020202027666C6167747970657327203D3E207B0A202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228353029270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202763635F6C697374272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832303029270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020277461726765745F74797065272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C27625C27272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202763686172283129270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F616374697665272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F7265717565737461626C65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F726571756573746565626C65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F6D756C7469706C696361626C65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E745F67726F75705F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E2027534554204E554C4C272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027726571756573745F67726F75705F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E2027534554204E554C4C272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020207D2C0A202020202020202020202767726F75705F636F6E74726F6C5F6D617027203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027656E747279272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D656D626572636F6E74726F6C272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276F74686572636F6E74726F6C272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763616E65646974272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202765646974636F6D706F6E656E7473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276564697462756773272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763616E636F6E6669726D272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F636F6E74726F6C5F6D61705F70726F647563745F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F636F6E74726F6C5F6D61705F67726F75705F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202767726F75705F67726F75705F6D617027203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D656D6265725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E746F725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E745F74797065272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F67726F75705F6D61705F6D656D6265725F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D656D6265725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E746F725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E745F74797065270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202767726F75707327203D3E207B0A202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027697362756767726F7570272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202775736572726567657870272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202769636F6E5F75726C272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A20202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202767726F7570735F6E616D655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020207D2C0A20202020202020202020276B6579776F72646465667327203D3E207B0A2020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276B6579776F7264646566735F6E616D655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276B6579776F72647327203D3E207B0A2020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276B6579776F72646964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276B6579776F726464656673272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276B6579776F7264735F6275675F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276B6579776F72646964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276B6579776F7264735F6B6579776F726469645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276B6579776F72646964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020207D2C0A20202020202020202020276C6F67696E5F6661696C75726527203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F67696E5F74696D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202769705F61646472272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228343029270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F67696E5F6661696C7572655F757365725F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276C6F67696E636F6F6B69657327203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6F6B6965272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228313629270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027697061646472272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228343029270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C61737475736564272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F67696E636F6F6B6965735F6C617374757365645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C61737475736564270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276C6F6E67646573637327203D3E207B0A202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7768656E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027776F726B5F74696D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027646563696D616C28372C3229270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202774686574657874272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E4754455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027697370726976617465272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027616C72656164795F77726170706564272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202774797065272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202765787472615F64617461272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E6764657363735F6275675F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027776F726B5F74696D65270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E6764657363735F77686F5F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E6764657363735F6275675F7768656E5F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7768656E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276C6F6E6764657363735F7461677327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027636F6D6D656E745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276C6F6E676465736373272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027746167272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228323429270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E6764657363735F746167735F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027746167270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276C6F6E6764657363735F746167735F616374697669747927203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276275675F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202762756773272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D6D656E745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027636F6D6D656E745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276C6F6E676465736373272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F7768656E272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276164646564272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228323429270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772656D6F766564272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228323429270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E6764657363735F746167735F61637469766974795F6275675F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276C6F6E6764657363735F746167735F7765696768747327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027746167272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228323429270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027776569676874272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F6E6764657363735F746167735F776569676874735F7461675F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027746167270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276D61696C5F73746167696E6727203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D657373616765272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E47424C4F42270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276D696C6573746F6E657327203D3E207B0A20202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D696C6573746F6E65735F70726F647563745F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276E616D65647175657269657327203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277175657279272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E4754455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D6564717565726965735F7573657269645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276E616D6564717565726965735F6C696E6B5F696E5F666F6F74657227203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D656471756572795F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276E616D656471756572696573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D6564717565726965735F6C696E6B5F696E5F666F6F7465725F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D656471756572795F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D6564717565726965735F6C696E6B5F696E5F666F6F7465725F7573657269645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276E616D656471756572795F67726F75705F6D617027203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D656471756572795F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276E616D656471756572696573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D656471756572795F67726F75705F6D61705F6E616D656471756572795F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D656471756572795F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D656471756572795F67726F75705F6D61705F67726F75705F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020276F705F73797327203D3E207B0A202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276F705F7379735F76616C75655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020276F705F7379735F736F72746B65795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020276F705F7379735F7669736962696C6974795F76616C75655F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020207D2C0A20202020202020202020277072696F7269747927203D3E207B0A2020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020277072696F726974795F76616C75655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020277072696F726974795F736F72746B65795F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020277072696F726974795F7669736962696C6974795F76616C75655F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020207D2C0A202020202020202020202770726F647563747327203D3E207B0A2020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027636C617373696669636174696F6E5F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202731272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027636C617373696669636174696F6E73272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202764656661756C746D696C6573746F6E65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C272D2D2D5C27272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027616C6C6F77735F756E636F6E6669726D6564272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F64756374735F6E616D655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020207D2C0A202020202020202020202770726F66696C655F73656172636827203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276275675F6C697374272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6973745F6F72646572272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C655F7365617263685F757365725F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202770726F66696C655F73657474696E6727203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773657474696E675F6E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202773657474696E67272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773657474696E675F76616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C655F73657474696E675F76616C75655F756E697175655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773657474696E675F6E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202770726F66696C657327203D3E207B0A2020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F67696E5F6E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202027637279707470617373776F7264272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722831323829270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020277265616C6E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202764697361626C656474657874272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202764697361626C655F6D61696C272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276D79627567736C696E6B272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202765787465726E5F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202769735F656E61626C6564272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276C6173745F7365656E5F64617465272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F6C6F67696E5F6E616D655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6F67696E5F6E616D65270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F65787465726E5F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202765787465726E5F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020207D2C0A202020202020202020202770726F66696C65735F616374697669747927203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777686F272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F7768656E272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C646964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276669656C6464656673272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276F6C6476616C7565272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E657776616C7565272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F61637469766974795F7573657269645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F61637469766974795F70726F66696C65735F7768656E5F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F7768656E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F66696C65735F61637469766974795F6669656C6469645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276669656C646964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027717569707327203D3E207B0A2020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202027717569706964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E2027534554204E554C4C272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202771756970272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722835313229270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202027617070726F766564272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020207D2C0A20202020202020202020277265705F706C6174666F726D27203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265705F706C6174666F726D5F76616C75655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265705F706C6174666F726D5F736F72746B65795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265705F706C6174666F726D5F7669736962696C6974795F76616C75655F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020277265706F72747327203D3E207B0A20202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020277175657279272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E4754455854270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020277265706F7274735F757365725F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020207D2C0A20202020202020202020277265736F6C7574696F6E27203D3E207B0A20202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265736F6C7574696F6E5F76616C75655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265736F6C7574696F6E5F736F72746B65795F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265736F6C7574696F6E5F7669736962696C6974795F76616C75655F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277669736962696C6974795F76616C75655F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020207D2C0A202020202020202020202773657269657327203D3E207B0A202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202763726561746F72272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202763617465676F7279272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20277365726965735F63617465676F72696573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202773756263617465676F7279272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20277365726965735F63617465676F72696573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276672657175656E6379272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020277175657279272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202769735F7075626C6963272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F63726561746F725F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202763726561746F72270A2020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F63617465676F72795F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202763617465676F7279272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773756263617465676F7279272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020207D2C0A20202020202020202020277365726965735F63617465676F7269657327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027534D414C4C53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F63617465676F726965735F6E616D655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020277365726965735F6461746127203D3E207B0A2020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20277365726965735F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E2027736572696573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F64617465272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F76616C7565272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F646174615F7365726965735F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277365726965735F64617465270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202773657474696E6727203D3E207B0A20202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202764656661756C745F76616C7565272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202769735F656E61626C6564272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202027737562636C617373272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020207D2C0A202020202020202020202773657474696E675F76616C756527203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202773657474696E67272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F7274696E646578272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773657474696E675F76616C75655F6E765F756E697175655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202773657474696E675F76616C75655F6E735F756E697175655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F7274696E646578270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020277374617475735F776F726B666C6F7727203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276F6C645F737461747573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276275675F737461747573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E65775F737461747573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20276275675F737461747573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027726571756972655F636F6D6D656E74272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277374617475735F776F726B666C6F775F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276F6C645F737461747573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E65775F737461747573270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202774616727203D3E207B0A202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020276E616D65272C0A20202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A20202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020277461675F757365725F69645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E616D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020207D2C0A2020202020202020202027746F6B656E7327203D3E207B0A202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027697373756564617465272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027746F6B656E272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228313629270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027746F6B656E74797065272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228313629270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020276576656E7464617461272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E202754494E5954455854270A20202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202027746F6B656E735F7573657269645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365726964270A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020207D2C0A202020202020202020202774735F6572726F7227203D3E207B0A2020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276572726F725F74696D65272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276A6F626964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276D657373616765272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6572726F725F66756E6369645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276572726F725F74696D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6572726F725F6572726F725F74696D655F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276572726F725F74696D65270A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6572726F725F6A6F6269645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020276A6F626964270A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020207D2C0A202020202020202020202774735F6578697473746174757327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276A6F626964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027737461747573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F6D706C6574696F6E5F74696D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202764656C6574655F6166746572272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F657869747374617475735F66756E6369645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F657869747374617475735F64656C6574655F61667465725F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202764656C6574655F6166746572270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202774735F66756E636D617027203D3E207B0A20202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636E616D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F66756E636D61705F66756E636E616D655F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636E616D65270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020207D2C0A202020202020202020202774735F6A6F6227203D3E207B0A202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020276A6F626964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027617267272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E47424C4F42270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027756E69716B6579272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027696E736572745F74696D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202772756E5F6166746572272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027677261626265645F756E74696C272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020277072696F72697479272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202027636F616C65736365272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A20202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6A6F625F66756E6369645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027756E69716B6579270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6A6F625F72756E5F61667465725F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202772756E5F6166746572272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964270A2020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6A6F625F636F616C657363655F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202027636F616C65736365272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202766756E636964270A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020207D2C0A202020202020202020202774735F6E6F746527203D3E207B0A20202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020276A6F626964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5434270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020276E6F74656B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722832353529270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274C4F4E47424C4F42270A2020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202774735F6E6F74655F6A6F6269645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276A6F626964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276E6F74656B6579270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020207D2C0A2020202020202020202027757365725F6170695F6B65797327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5453455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276170695F6B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20275641524348415228343029270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276465736372697074696F6E272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027564152434841522832353529270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277265766F6B6564272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276C6173745F75736564272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6170695F6B6579735F6170695F6B65795F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276170695F6B6579270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6170695F6B6579735F757365725F69645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202027757365725F67726F75705F6D617027203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202767726F757073272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973626C657373272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E745F74797065272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20302C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5431270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F67726F75705F6D61705F757365725F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027757365725F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202767726F75705F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276772616E745F74797065272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276973626C657373270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202776657273696F6E7327203D3E207B0A2020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F6475637473272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020276973616374697665272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202754525545272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202776657273696F6E735F70726F647563745F69645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202770726F647563745F6964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202776616C7565270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020207D2C0A2020202020202020202027776174636827203D3E207B0A2020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202777617463686572272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202777617463686564272C0A202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A202020202020202020202020202020202020202020202020202020202020202020202020207D0A20202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202777617463685F776174636865725F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777617463686572272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202777617463686564270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027554E49515545270A20202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202777617463685F776174636865645F696478272C0A20202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202777617463686564270A20202020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020202020202020202020202020202020205D0A2020202020202020202020202020202020202020207D2C0A20202020202020202020277768696E655F6576656E747327203D3E207B0A202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276F776E65725F757365726964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E2027757365726964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E202770726F66696C6573272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277375626A656374272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722831323829270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027626F6479272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D54455854270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D61696C69666E6F62756773272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020277768696E655F7175657269657327203D3E207B0A20202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276576656E746964272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20277768696E655F6576656E7473272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202771756572795F6E616D65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228363429270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027736F72746B6579272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276F6E656D61696C706572627567272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202746414C5345272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027424F4F4C45414E270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277469746C65272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E20275C275C27272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027766172636861722831323829270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A2020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277768696E655F717565726965735F6576656E7469645F696478272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276576656E746964270A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A20202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020277768696E655F7363686564756C657327203D3E207B0A202020202020202020202020202020202020202020202020202020202020202020274649454C445327203D3E205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275052494D4152594B455927203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274D454449554D53455249414C270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276576656E746964272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275245464552454E43455327203D3E207B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202027434F4C554D4E27203D3E20276964272C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454C45544527203D3E202743415343414445272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275441424C4527203D3E20277768696E655F6576656E7473272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276372656174656427203D3E20310A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772756E5F646179272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772756E5F74696D65272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20277661726368617228333229270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772756E5F6E657874272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E20274441544554494D45270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D61696C746F272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5433270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D2C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276D61696C746F5F74797065272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202744454641554C5427203D3E202730272C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020274E4F544E554C4C27203D3E20312C0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020275459504527203D3E2027494E5432270A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020207D0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A20202020202020202020202020202020202020202020202020202020202020202027494E444558455327203D3E205B0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277768696E655F7363686564756C65735F72756E5F6E6578745F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A20202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202772756E5F6E657874270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D2C0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020277768696E655F7363686564756C65735F6576656E7469645F696478272C0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205B0A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020276576656E746964270A2020202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020202020202020202020202020202020205D0A202020202020202020202020202020202020202020202020202020202020207D0A20202020202020207D3B0A,3.00);
/*!40000 ALTER TABLE `bz_schema` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `category_group_map`
--

DROP TABLE IF EXISTS `category_group_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `category_group_map` (
  `category_id` smallint(6) NOT NULL,
  `group_id` mediumint(9) NOT NULL,
  UNIQUE KEY `category_group_map_category_id_idx` (`category_id`,`group_id`),
  KEY `fk_category_group_map_group_id_groups_id` (`group_id`),
  CONSTRAINT `fk_category_group_map_category_id_series_categories_id` FOREIGN KEY (`category_id`) REFERENCES `series_categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_category_group_map_group_id_groups_id` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category_group_map`
--

LOCK TABLES `category_group_map` WRITE;
/*!40000 ALTER TABLE `category_group_map` DISABLE KEYS */;
/*!40000 ALTER TABLE `category_group_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cc`
--

DROP TABLE IF EXISTS `cc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cc` (
  `bug_id` mediumint(9) NOT NULL,
  `who` mediumint(9) NOT NULL,
  UNIQUE KEY `cc_bug_id_idx` (`bug_id`,`who`),
  KEY `cc_who_idx` (`who`),
  CONSTRAINT `fk_cc_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cc_who_profiles_userid` FOREIGN KEY (`who`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cc`
--

LOCK TABLES `cc` WRITE;
/*!40000 ALTER TABLE `cc` DISABLE KEYS */;
INSERT INTO `cc` VALUES (1,6);
INSERT INTO `cc` VALUES (2,4);
INSERT INTO `cc` VALUES (2,6);
INSERT INTO `cc` VALUES (3,6);
/*!40000 ALTER TABLE `cc` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cf_fidelity_multi`
--

DROP TABLE IF EXISTS `cf_fidelity_multi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cf_fidelity_multi` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cf_fidelity_multi_value_idx` (`value`),
  KEY `cf_fidelity_multi_sortkey_idx` (`sortkey`,`value`),
  KEY `cf_fidelity_multi_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cf_fidelity_multi`
--

LOCK TABLES `cf_fidelity_multi` WRITE;
/*!40000 ALTER TABLE `cf_fidelity_multi` DISABLE KEYS */;
/*!40000 ALTER TABLE `cf_fidelity_multi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cf_fidelity_select`
--

DROP TABLE IF EXISTS `cf_fidelity_select`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cf_fidelity_select` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cf_fidelity_select_value_idx` (`value`),
  KEY `cf_fidelity_select_visibility_value_id_idx` (`visibility_value_id`),
  KEY `cf_fidelity_select_sortkey_idx` (`sortkey`,`value`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cf_fidelity_select`
--

LOCK TABLES `cf_fidelity_select` WRITE;
/*!40000 ALTER TABLE `cf_fidelity_select` DISABLE KEYS */;
INSERT INTO `cf_fidelity_select` VALUES (1,'---',0,1,NULL);
/*!40000 ALTER TABLE `cf_fidelity_select` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `classifications`
--

DROP TABLE IF EXISTS `classifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `classifications` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `description` mediumtext DEFAULT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `classifications_name_idx` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `classifications`
--

LOCK TABLES `classifications` WRITE;
/*!40000 ALTER TABLE `classifications` DISABLE KEYS */;
INSERT INTO `classifications` VALUES (1,'Unclassified','Not assigned to any classification',0);
INSERT INTO `classifications` VALUES (2,'Fidelity',NULL,0);
/*!40000 ALTER TABLE `classifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `component_cc`
--

DROP TABLE IF EXISTS `component_cc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `component_cc` (
  `user_id` mediumint(9) NOT NULL,
  `component_id` mediumint(9) NOT NULL,
  UNIQUE KEY `component_cc_user_id_idx` (`component_id`,`user_id`),
  KEY `fk_component_cc_user_id_profiles_userid` (`user_id`),
  CONSTRAINT `fk_component_cc_component_id_components_id` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_component_cc_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `component_cc`
--

LOCK TABLES `component_cc` WRITE;
/*!40000 ALTER TABLE `component_cc` DISABLE KEYS */;
INSERT INTO `component_cc` VALUES (6,2);
/*!40000 ALTER TABLE `component_cc` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `components`
--

DROP TABLE IF EXISTS `components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `components` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `product_id` smallint(6) NOT NULL,
  `initialowner` mediumint(9) NOT NULL,
  `initialqacontact` mediumint(9) DEFAULT NULL,
  `description` mediumtext NOT NULL,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `components_product_id_idx` (`product_id`,`name`),
  KEY `components_name_idx` (`name`),
  KEY `fk_components_initialowner_profiles_userid` (`initialowner`),
  KEY `fk_components_initialqacontact_profiles_userid` (`initialqacontact`),
  CONSTRAINT `fk_components_initialowner_profiles_userid` FOREIGN KEY (`initialowner`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE,
  CONSTRAINT `fk_components_initialqacontact_profiles_userid` FOREIGN KEY (`initialqacontact`) REFERENCES `profiles` (`userid`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_components_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `components`
--

LOCK TABLES `components` WRITE;
/*!40000 ALTER TABLE `components` DISABLE KEYS */;
INSERT INTO `components` VALUES (1,'TestComponent',1,2,NULL,'This is a test component in the test product database. This ought to be blown away and replaced with real stuff in a finished installation of Bugzilla.',1);
INSERT INTO `components` VALUES (2,'Core',2,3,NULL,'seed component',1);
/*!40000 ALTER TABLE `components` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dependencies`
--

DROP TABLE IF EXISTS `dependencies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `dependencies` (
  `blocked` mediumint(9) NOT NULL,
  `dependson` mediumint(9) NOT NULL,
  UNIQUE KEY `dependencies_blocked_idx` (`blocked`,`dependson`),
  KEY `dependencies_dependson_idx` (`dependson`),
  CONSTRAINT `fk_dependencies_blocked_bugs_bug_id` FOREIGN KEY (`blocked`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_dependencies_dependson_bugs_bug_id` FOREIGN KEY (`dependson`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dependencies`
--

LOCK TABLES `dependencies` WRITE;
/*!40000 ALTER TABLE `dependencies` DISABLE KEYS */;
INSERT INTO `dependencies` VALUES (2,1);
/*!40000 ALTER TABLE `dependencies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `duplicates`
--

DROP TABLE IF EXISTS `duplicates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `duplicates` (
  `dupe_of` mediumint(9) NOT NULL,
  `dupe` mediumint(9) NOT NULL,
  PRIMARY KEY (`dupe`),
  KEY `fk_duplicates_dupe_of_bugs_bug_id` (`dupe_of`),
  CONSTRAINT `fk_duplicates_dupe_bugs_bug_id` FOREIGN KEY (`dupe`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_duplicates_dupe_of_bugs_bug_id` FOREIGN KEY (`dupe_of`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `duplicates`
--

LOCK TABLES `duplicates` WRITE;
/*!40000 ALTER TABLE `duplicates` DISABLE KEYS */;
INSERT INTO `duplicates` VALUES (1,3);
/*!40000 ALTER TABLE `duplicates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_bug_ignore`
--

DROP TABLE IF EXISTS `email_bug_ignore`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_bug_ignore` (
  `user_id` mediumint(9) NOT NULL,
  `bug_id` mediumint(9) NOT NULL,
  UNIQUE KEY `email_bug_ignore_user_id_idx` (`user_id`,`bug_id`),
  KEY `fk_email_bug_ignore_bug_id_bugs_bug_id` (`bug_id`),
  CONSTRAINT `fk_email_bug_ignore_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_email_bug_ignore_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_bug_ignore`
--

LOCK TABLES `email_bug_ignore` WRITE;
/*!40000 ALTER TABLE `email_bug_ignore` DISABLE KEYS */;
/*!40000 ALTER TABLE `email_bug_ignore` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_setting`
--

DROP TABLE IF EXISTS `email_setting`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_setting` (
  `user_id` mediumint(9) NOT NULL,
  `relationship` tinyint(4) NOT NULL,
  `event` tinyint(4) NOT NULL,
  UNIQUE KEY `email_setting_user_id_idx` (`user_id`,`relationship`,`event`),
  CONSTRAINT `fk_email_setting_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_setting`
--

LOCK TABLES `email_setting` WRITE;
/*!40000 ALTER TABLE `email_setting` DISABLE KEYS */;
INSERT INTO `email_setting` VALUES (2,0,0);
INSERT INTO `email_setting` VALUES (2,0,1);
INSERT INTO `email_setting` VALUES (2,0,2);
INSERT INTO `email_setting` VALUES (2,0,3);
INSERT INTO `email_setting` VALUES (2,0,4);
INSERT INTO `email_setting` VALUES (2,0,5);
INSERT INTO `email_setting` VALUES (2,0,6);
INSERT INTO `email_setting` VALUES (2,0,7);
INSERT INTO `email_setting` VALUES (2,0,9);
INSERT INTO `email_setting` VALUES (2,0,10);
INSERT INTO `email_setting` VALUES (2,0,11);
INSERT INTO `email_setting` VALUES (2,0,50);
INSERT INTO `email_setting` VALUES (2,1,0);
INSERT INTO `email_setting` VALUES (2,1,1);
INSERT INTO `email_setting` VALUES (2,1,2);
INSERT INTO `email_setting` VALUES (2,1,3);
INSERT INTO `email_setting` VALUES (2,1,4);
INSERT INTO `email_setting` VALUES (2,1,5);
INSERT INTO `email_setting` VALUES (2,1,6);
INSERT INTO `email_setting` VALUES (2,1,7);
INSERT INTO `email_setting` VALUES (2,1,9);
INSERT INTO `email_setting` VALUES (2,1,10);
INSERT INTO `email_setting` VALUES (2,1,11);
INSERT INTO `email_setting` VALUES (2,1,50);
INSERT INTO `email_setting` VALUES (2,2,0);
INSERT INTO `email_setting` VALUES (2,2,1);
INSERT INTO `email_setting` VALUES (2,2,2);
INSERT INTO `email_setting` VALUES (2,2,3);
INSERT INTO `email_setting` VALUES (2,2,4);
INSERT INTO `email_setting` VALUES (2,2,5);
INSERT INTO `email_setting` VALUES (2,2,6);
INSERT INTO `email_setting` VALUES (2,2,7);
INSERT INTO `email_setting` VALUES (2,2,8);
INSERT INTO `email_setting` VALUES (2,2,9);
INSERT INTO `email_setting` VALUES (2,2,10);
INSERT INTO `email_setting` VALUES (2,2,11);
INSERT INTO `email_setting` VALUES (2,2,50);
INSERT INTO `email_setting` VALUES (2,3,0);
INSERT INTO `email_setting` VALUES (2,3,1);
INSERT INTO `email_setting` VALUES (2,3,2);
INSERT INTO `email_setting` VALUES (2,3,3);
INSERT INTO `email_setting` VALUES (2,3,4);
INSERT INTO `email_setting` VALUES (2,3,5);
INSERT INTO `email_setting` VALUES (2,3,6);
INSERT INTO `email_setting` VALUES (2,3,7);
INSERT INTO `email_setting` VALUES (2,3,9);
INSERT INTO `email_setting` VALUES (2,3,10);
INSERT INTO `email_setting` VALUES (2,3,11);
INSERT INTO `email_setting` VALUES (2,3,50);
INSERT INTO `email_setting` VALUES (2,5,0);
INSERT INTO `email_setting` VALUES (2,5,1);
INSERT INTO `email_setting` VALUES (2,5,2);
INSERT INTO `email_setting` VALUES (2,5,3);
INSERT INTO `email_setting` VALUES (2,5,4);
INSERT INTO `email_setting` VALUES (2,5,5);
INSERT INTO `email_setting` VALUES (2,5,6);
INSERT INTO `email_setting` VALUES (2,5,7);
INSERT INTO `email_setting` VALUES (2,5,9);
INSERT INTO `email_setting` VALUES (2,5,10);
INSERT INTO `email_setting` VALUES (2,5,11);
INSERT INTO `email_setting` VALUES (2,5,50);
INSERT INTO `email_setting` VALUES (2,100,100);
INSERT INTO `email_setting` VALUES (2,100,101);
INSERT INTO `email_setting` VALUES (3,0,0);
INSERT INTO `email_setting` VALUES (3,0,1);
INSERT INTO `email_setting` VALUES (3,0,2);
INSERT INTO `email_setting` VALUES (3,0,3);
INSERT INTO `email_setting` VALUES (3,0,4);
INSERT INTO `email_setting` VALUES (3,0,5);
INSERT INTO `email_setting` VALUES (3,0,6);
INSERT INTO `email_setting` VALUES (3,0,7);
INSERT INTO `email_setting` VALUES (3,0,9);
INSERT INTO `email_setting` VALUES (3,0,10);
INSERT INTO `email_setting` VALUES (3,0,11);
INSERT INTO `email_setting` VALUES (3,0,50);
INSERT INTO `email_setting` VALUES (3,1,0);
INSERT INTO `email_setting` VALUES (3,1,1);
INSERT INTO `email_setting` VALUES (3,1,2);
INSERT INTO `email_setting` VALUES (3,1,3);
INSERT INTO `email_setting` VALUES (3,1,4);
INSERT INTO `email_setting` VALUES (3,1,5);
INSERT INTO `email_setting` VALUES (3,1,6);
INSERT INTO `email_setting` VALUES (3,1,7);
INSERT INTO `email_setting` VALUES (3,1,9);
INSERT INTO `email_setting` VALUES (3,1,10);
INSERT INTO `email_setting` VALUES (3,1,11);
INSERT INTO `email_setting` VALUES (3,1,50);
INSERT INTO `email_setting` VALUES (3,2,0);
INSERT INTO `email_setting` VALUES (3,2,1);
INSERT INTO `email_setting` VALUES (3,2,2);
INSERT INTO `email_setting` VALUES (3,2,3);
INSERT INTO `email_setting` VALUES (3,2,4);
INSERT INTO `email_setting` VALUES (3,2,5);
INSERT INTO `email_setting` VALUES (3,2,6);
INSERT INTO `email_setting` VALUES (3,2,7);
INSERT INTO `email_setting` VALUES (3,2,8);
INSERT INTO `email_setting` VALUES (3,2,9);
INSERT INTO `email_setting` VALUES (3,2,10);
INSERT INTO `email_setting` VALUES (3,2,11);
INSERT INTO `email_setting` VALUES (3,2,50);
INSERT INTO `email_setting` VALUES (3,3,0);
INSERT INTO `email_setting` VALUES (3,3,1);
INSERT INTO `email_setting` VALUES (3,3,2);
INSERT INTO `email_setting` VALUES (3,3,3);
INSERT INTO `email_setting` VALUES (3,3,4);
INSERT INTO `email_setting` VALUES (3,3,5);
INSERT INTO `email_setting` VALUES (3,3,6);
INSERT INTO `email_setting` VALUES (3,3,7);
INSERT INTO `email_setting` VALUES (3,3,9);
INSERT INTO `email_setting` VALUES (3,3,10);
INSERT INTO `email_setting` VALUES (3,3,11);
INSERT INTO `email_setting` VALUES (3,3,50);
INSERT INTO `email_setting` VALUES (3,5,0);
INSERT INTO `email_setting` VALUES (3,5,1);
INSERT INTO `email_setting` VALUES (3,5,2);
INSERT INTO `email_setting` VALUES (3,5,3);
INSERT INTO `email_setting` VALUES (3,5,4);
INSERT INTO `email_setting` VALUES (3,5,5);
INSERT INTO `email_setting` VALUES (3,5,6);
INSERT INTO `email_setting` VALUES (3,5,7);
INSERT INTO `email_setting` VALUES (3,5,9);
INSERT INTO `email_setting` VALUES (3,5,10);
INSERT INTO `email_setting` VALUES (3,5,11);
INSERT INTO `email_setting` VALUES (3,5,50);
INSERT INTO `email_setting` VALUES (3,100,100);
INSERT INTO `email_setting` VALUES (3,100,101);
INSERT INTO `email_setting` VALUES (4,0,0);
INSERT INTO `email_setting` VALUES (4,0,1);
INSERT INTO `email_setting` VALUES (4,0,2);
INSERT INTO `email_setting` VALUES (4,0,3);
INSERT INTO `email_setting` VALUES (4,0,4);
INSERT INTO `email_setting` VALUES (4,0,5);
INSERT INTO `email_setting` VALUES (4,0,6);
INSERT INTO `email_setting` VALUES (4,0,7);
INSERT INTO `email_setting` VALUES (4,0,9);
INSERT INTO `email_setting` VALUES (4,0,10);
INSERT INTO `email_setting` VALUES (4,0,11);
INSERT INTO `email_setting` VALUES (4,0,50);
INSERT INTO `email_setting` VALUES (4,1,0);
INSERT INTO `email_setting` VALUES (4,1,1);
INSERT INTO `email_setting` VALUES (4,1,2);
INSERT INTO `email_setting` VALUES (4,1,3);
INSERT INTO `email_setting` VALUES (4,1,4);
INSERT INTO `email_setting` VALUES (4,1,5);
INSERT INTO `email_setting` VALUES (4,1,6);
INSERT INTO `email_setting` VALUES (4,1,7);
INSERT INTO `email_setting` VALUES (4,1,9);
INSERT INTO `email_setting` VALUES (4,1,10);
INSERT INTO `email_setting` VALUES (4,1,11);
INSERT INTO `email_setting` VALUES (4,1,50);
INSERT INTO `email_setting` VALUES (4,2,0);
INSERT INTO `email_setting` VALUES (4,2,1);
INSERT INTO `email_setting` VALUES (4,2,2);
INSERT INTO `email_setting` VALUES (4,2,3);
INSERT INTO `email_setting` VALUES (4,2,4);
INSERT INTO `email_setting` VALUES (4,2,5);
INSERT INTO `email_setting` VALUES (4,2,6);
INSERT INTO `email_setting` VALUES (4,2,7);
INSERT INTO `email_setting` VALUES (4,2,8);
INSERT INTO `email_setting` VALUES (4,2,9);
INSERT INTO `email_setting` VALUES (4,2,10);
INSERT INTO `email_setting` VALUES (4,2,11);
INSERT INTO `email_setting` VALUES (4,2,50);
INSERT INTO `email_setting` VALUES (4,3,0);
INSERT INTO `email_setting` VALUES (4,3,1);
INSERT INTO `email_setting` VALUES (4,3,2);
INSERT INTO `email_setting` VALUES (4,3,3);
INSERT INTO `email_setting` VALUES (4,3,4);
INSERT INTO `email_setting` VALUES (4,3,5);
INSERT INTO `email_setting` VALUES (4,3,6);
INSERT INTO `email_setting` VALUES (4,3,7);
INSERT INTO `email_setting` VALUES (4,3,9);
INSERT INTO `email_setting` VALUES (4,3,10);
INSERT INTO `email_setting` VALUES (4,3,11);
INSERT INTO `email_setting` VALUES (4,3,50);
INSERT INTO `email_setting` VALUES (4,5,0);
INSERT INTO `email_setting` VALUES (4,5,1);
INSERT INTO `email_setting` VALUES (4,5,2);
INSERT INTO `email_setting` VALUES (4,5,3);
INSERT INTO `email_setting` VALUES (4,5,4);
INSERT INTO `email_setting` VALUES (4,5,5);
INSERT INTO `email_setting` VALUES (4,5,6);
INSERT INTO `email_setting` VALUES (4,5,7);
INSERT INTO `email_setting` VALUES (4,5,9);
INSERT INTO `email_setting` VALUES (4,5,10);
INSERT INTO `email_setting` VALUES (4,5,11);
INSERT INTO `email_setting` VALUES (4,5,50);
INSERT INTO `email_setting` VALUES (4,100,100);
INSERT INTO `email_setting` VALUES (4,100,101);
INSERT INTO `email_setting` VALUES (5,0,0);
INSERT INTO `email_setting` VALUES (5,0,1);
INSERT INTO `email_setting` VALUES (5,0,2);
INSERT INTO `email_setting` VALUES (5,0,3);
INSERT INTO `email_setting` VALUES (5,0,4);
INSERT INTO `email_setting` VALUES (5,0,5);
INSERT INTO `email_setting` VALUES (5,0,6);
INSERT INTO `email_setting` VALUES (5,0,7);
INSERT INTO `email_setting` VALUES (5,0,9);
INSERT INTO `email_setting` VALUES (5,0,10);
INSERT INTO `email_setting` VALUES (5,0,11);
INSERT INTO `email_setting` VALUES (5,0,50);
INSERT INTO `email_setting` VALUES (5,1,0);
INSERT INTO `email_setting` VALUES (5,1,1);
INSERT INTO `email_setting` VALUES (5,1,2);
INSERT INTO `email_setting` VALUES (5,1,3);
INSERT INTO `email_setting` VALUES (5,1,4);
INSERT INTO `email_setting` VALUES (5,1,5);
INSERT INTO `email_setting` VALUES (5,1,6);
INSERT INTO `email_setting` VALUES (5,1,7);
INSERT INTO `email_setting` VALUES (5,1,9);
INSERT INTO `email_setting` VALUES (5,1,10);
INSERT INTO `email_setting` VALUES (5,1,11);
INSERT INTO `email_setting` VALUES (5,1,50);
INSERT INTO `email_setting` VALUES (5,2,0);
INSERT INTO `email_setting` VALUES (5,2,1);
INSERT INTO `email_setting` VALUES (5,2,2);
INSERT INTO `email_setting` VALUES (5,2,3);
INSERT INTO `email_setting` VALUES (5,2,4);
INSERT INTO `email_setting` VALUES (5,2,5);
INSERT INTO `email_setting` VALUES (5,2,6);
INSERT INTO `email_setting` VALUES (5,2,7);
INSERT INTO `email_setting` VALUES (5,2,8);
INSERT INTO `email_setting` VALUES (5,2,9);
INSERT INTO `email_setting` VALUES (5,2,10);
INSERT INTO `email_setting` VALUES (5,2,11);
INSERT INTO `email_setting` VALUES (5,2,50);
INSERT INTO `email_setting` VALUES (5,3,0);
INSERT INTO `email_setting` VALUES (5,3,1);
INSERT INTO `email_setting` VALUES (5,3,2);
INSERT INTO `email_setting` VALUES (5,3,3);
INSERT INTO `email_setting` VALUES (5,3,4);
INSERT INTO `email_setting` VALUES (5,3,5);
INSERT INTO `email_setting` VALUES (5,3,6);
INSERT INTO `email_setting` VALUES (5,3,7);
INSERT INTO `email_setting` VALUES (5,3,9);
INSERT INTO `email_setting` VALUES (5,3,10);
INSERT INTO `email_setting` VALUES (5,3,11);
INSERT INTO `email_setting` VALUES (5,3,50);
INSERT INTO `email_setting` VALUES (5,5,0);
INSERT INTO `email_setting` VALUES (5,5,1);
INSERT INTO `email_setting` VALUES (5,5,2);
INSERT INTO `email_setting` VALUES (5,5,3);
INSERT INTO `email_setting` VALUES (5,5,4);
INSERT INTO `email_setting` VALUES (5,5,5);
INSERT INTO `email_setting` VALUES (5,5,6);
INSERT INTO `email_setting` VALUES (5,5,7);
INSERT INTO `email_setting` VALUES (5,5,9);
INSERT INTO `email_setting` VALUES (5,5,10);
INSERT INTO `email_setting` VALUES (5,5,11);
INSERT INTO `email_setting` VALUES (5,5,50);
INSERT INTO `email_setting` VALUES (5,100,100);
INSERT INTO `email_setting` VALUES (5,100,101);
INSERT INTO `email_setting` VALUES (6,0,1);
INSERT INTO `email_setting` VALUES (6,1,2);
/*!40000 ALTER TABLE `email_setting` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `field_visibility`
--

DROP TABLE IF EXISTS `field_visibility`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `field_visibility` (
  `field_id` mediumint(9) DEFAULT NULL,
  `value_id` smallint(6) NOT NULL,
  UNIQUE KEY `field_visibility_field_id_idx` (`field_id`,`value_id`),
  CONSTRAINT `fk_field_visibility_field_id_fielddefs_id` FOREIGN KEY (`field_id`) REFERENCES `fielddefs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `field_visibility`
--

LOCK TABLES `field_visibility` WRITE;
/*!40000 ALTER TABLE `field_visibility` DISABLE KEYS */;
/*!40000 ALTER TABLE `field_visibility` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fielddefs`
--

DROP TABLE IF EXISTS `fielddefs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `fielddefs` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `type` smallint(6) NOT NULL DEFAULT 0,
  `custom` tinyint(4) NOT NULL DEFAULT 0,
  `description` tinytext NOT NULL,
  `long_desc` varchar(255) NOT NULL DEFAULT '',
  `mailhead` tinyint(4) NOT NULL DEFAULT 0,
  `sortkey` smallint(6) NOT NULL,
  `obsolete` tinyint(4) NOT NULL DEFAULT 0,
  `enter_bug` tinyint(4) NOT NULL DEFAULT 0,
  `buglist` tinyint(4) NOT NULL DEFAULT 0,
  `visibility_field_id` mediumint(9) DEFAULT NULL,
  `value_field_id` mediumint(9) DEFAULT NULL,
  `reverse_desc` tinytext DEFAULT NULL,
  `is_mandatory` tinyint(4) NOT NULL DEFAULT 0,
  `is_numeric` tinyint(4) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `fielddefs_name_idx` (`name`),
  KEY `fielddefs_sortkey_idx` (`sortkey`),
  KEY `fielddefs_value_field_id_idx` (`value_field_id`),
  KEY `fielddefs_is_mandatory_idx` (`is_mandatory`),
  KEY `fk_fielddefs_visibility_field_id_fielddefs_id` (`visibility_field_id`),
  CONSTRAINT `fk_fielddefs_value_field_id_fielddefs_id` FOREIGN KEY (`value_field_id`) REFERENCES `fielddefs` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_fielddefs_visibility_field_id_fielddefs_id` FOREIGN KEY (`visibility_field_id`) REFERENCES `fielddefs` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=68 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fielddefs`
--

LOCK TABLES `fielddefs` WRITE;
/*!40000 ALTER TABLE `fielddefs` DISABLE KEYS */;
INSERT INTO `fielddefs` VALUES (1,'bug_id',0,0,'Bug #','',1,100,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (2,'short_desc',0,0,'Summary','',1,200,0,0,1,NULL,NULL,NULL,1,0);
INSERT INTO `fielddefs` VALUES (3,'classification',2,0,'Classification','',1,300,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (4,'product',2,0,'Product','',1,400,0,0,1,NULL,NULL,NULL,1,0);
INSERT INTO `fielddefs` VALUES (5,'version',0,0,'Version','',1,500,0,0,1,NULL,NULL,NULL,1,0);
INSERT INTO `fielddefs` VALUES (6,'rep_platform',2,0,'Platform','',1,600,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (7,'bug_file_loc',0,0,'URL','',1,700,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (8,'op_sys',2,0,'OS/Version','',1,800,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (9,'bug_status',2,0,'Status','',1,900,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (10,'status_whiteboard',0,0,'Status Whiteboard','',1,1000,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (11,'keywords',8,0,'Keywords','',1,1100,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (12,'resolution',2,0,'Resolution','',0,1200,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (13,'bug_severity',2,0,'Severity','',1,1300,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (14,'priority',2,0,'Priority','',1,1400,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (15,'component',2,0,'Component','',1,1500,0,0,1,NULL,NULL,NULL,1,0);
INSERT INTO `fielddefs` VALUES (16,'assigned_to',0,0,'AssignedTo','',1,1600,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (17,'reporter',0,0,'ReportedBy','',1,1700,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (18,'qa_contact',0,0,'QAContact','',1,1800,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (19,'assigned_to_realname',0,0,'AssignedToName','',0,1900,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (20,'reporter_realname',0,0,'ReportedByName','',0,2000,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (21,'qa_contact_realname',0,0,'QAContactName','',0,2100,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (22,'cc',0,0,'CC','',1,2200,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (23,'dependson',0,0,'Depends on','',1,2300,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (24,'blocked',0,0,'Blocks','',1,2400,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (25,'attachments.description',0,0,'Attachment description','',0,2500,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (26,'attachments.filename',0,0,'Attachment filename','',0,2600,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (27,'attachments.mimetype',0,0,'Attachment mime type','',0,2700,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (28,'attachments.ispatch',0,0,'Attachment is patch','',0,2800,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (29,'attachments.isobsolete',0,0,'Attachment is obsolete','',0,2900,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (30,'attachments.isprivate',0,0,'Attachment is private','',0,3000,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (31,'attachments.submitter',0,0,'Attachment creator','',0,3100,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (32,'target_milestone',0,0,'Target Milestone','',1,3200,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (33,'creation_ts',0,0,'Creation date','',0,3300,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (34,'delta_ts',0,0,'Last changed date','',0,3400,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (35,'longdesc',0,0,'Comment','',0,3500,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (36,'longdescs.isprivate',0,0,'Comment is private','',0,3600,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (37,'longdescs.count',0,0,'Number of Comments','',0,3700,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (38,'alias',0,0,'Alias','',0,3800,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (39,'everconfirmed',0,0,'Ever Confirmed','',0,3900,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (40,'reporter_accessible',0,0,'Reporter Accessible','',0,4000,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (41,'cclist_accessible',0,0,'CC Accessible','',0,4100,0,0,0,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (42,'bug_group',0,0,'Group','',1,4200,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (43,'estimated_time',0,0,'Estimated Hours','',1,4300,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (44,'remaining_time',0,0,'Remaining Hours','',0,4400,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (45,'deadline',5,0,'Deadline','',1,4500,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (46,'commenter',0,0,'Commenter','',0,4600,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (47,'flagtypes.name',0,0,'Flags','',0,4700,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (48,'requestees.login_name',0,0,'Flag Requestee','',0,4800,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (49,'setters.login_name',0,0,'Flag Setter','',0,4900,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (50,'work_time',0,0,'Hours Worked','',0,5000,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (51,'percentage_complete',0,0,'Percentage Complete','',0,5100,0,0,1,NULL,NULL,NULL,0,1);
INSERT INTO `fielddefs` VALUES (52,'content',0,0,'Content','',0,5200,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (53,'attach_data.thedata',0,0,'Attachment data','',0,5300,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (54,'owner_idle_time',0,0,'Time Since Assignee Touched','',0,5400,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (55,'see_also',7,0,'See Also','',0,5500,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (56,'tag',8,0,'Personal Tags','',0,5600,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (57,'last_visit_ts',5,0,'Last Visit','',0,5700,0,0,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (58,'comment_tag',0,0,'Comment Tag','',0,5800,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (59,'days_elapsed',0,0,'Days since bug changed','',0,5900,0,0,0,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (60,'cf_fidelity_bugid',6,1,'seed bug id','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (61,'cf_fidelity_date',9,1,'seed date','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (62,'cf_fidelity_datetime',5,1,'seed datetime','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (63,'cf_fidelity_integer',10,1,'seed integer','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (64,'cf_fidelity_multi',3,1,'seed multi','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (65,'cf_fidelity_select',2,1,'seed select','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (66,'cf_fidelity_text',1,1,'seed free text','',0,100,0,1,1,NULL,NULL,NULL,0,0);
INSERT INTO `fielddefs` VALUES (67,'cf_fidelity_textarea',4,1,'seed large text','',0,100,0,1,1,NULL,NULL,NULL,0,0);
/*!40000 ALTER TABLE `fielddefs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flagexclusions`
--

DROP TABLE IF EXISTS `flagexclusions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `flagexclusions` (
  `type_id` mediumint(9) NOT NULL,
  `product_id` smallint(6) DEFAULT NULL,
  `component_id` mediumint(9) DEFAULT NULL,
  UNIQUE KEY `flagexclusions_type_id_idx` (`type_id`,`product_id`,`component_id`),
  KEY `fk_flagexclusions_component_id_components_id` (`component_id`),
  KEY `fk_flagexclusions_product_id_products_id` (`product_id`),
  CONSTRAINT `fk_flagexclusions_component_id_components_id` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_flagexclusions_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_flagexclusions_type_id_flagtypes_id` FOREIGN KEY (`type_id`) REFERENCES `flagtypes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flagexclusions`
--

LOCK TABLES `flagexclusions` WRITE;
/*!40000 ALTER TABLE `flagexclusions` DISABLE KEYS */;
/*!40000 ALTER TABLE `flagexclusions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flaginclusions`
--

DROP TABLE IF EXISTS `flaginclusions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `flaginclusions` (
  `type_id` mediumint(9) NOT NULL,
  `product_id` smallint(6) DEFAULT NULL,
  `component_id` mediumint(9) DEFAULT NULL,
  UNIQUE KEY `flaginclusions_type_id_idx` (`type_id`,`product_id`,`component_id`),
  KEY `fk_flaginclusions_product_id_products_id` (`product_id`),
  KEY `fk_flaginclusions_component_id_components_id` (`component_id`),
  CONSTRAINT `fk_flaginclusions_component_id_components_id` FOREIGN KEY (`component_id`) REFERENCES `components` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_flaginclusions_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_flaginclusions_type_id_flagtypes_id` FOREIGN KEY (`type_id`) REFERENCES `flagtypes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flaginclusions`
--

LOCK TABLES `flaginclusions` WRITE;
/*!40000 ALTER TABLE `flaginclusions` DISABLE KEYS */;
INSERT INTO `flaginclusions` VALUES (1,2,2);
INSERT INTO `flaginclusions` VALUES (2,2,2);
/*!40000 ALTER TABLE `flaginclusions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flags`
--

DROP TABLE IF EXISTS `flags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `flags` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `type_id` mediumint(9) NOT NULL,
  `status` char(1) NOT NULL,
  `bug_id` mediumint(9) NOT NULL,
  `attach_id` mediumint(9) DEFAULT NULL,
  `creation_date` datetime NOT NULL,
  `modification_date` datetime DEFAULT NULL,
  `setter_id` mediumint(9) NOT NULL,
  `requestee_id` mediumint(9) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `flags_bug_id_idx` (`bug_id`,`attach_id`),
  KEY `flags_setter_id_idx` (`setter_id`),
  KEY `flags_requestee_id_idx` (`requestee_id`),
  KEY `flags_type_id_idx` (`type_id`),
  KEY `fk_flags_attach_id_attachments_attach_id` (`attach_id`),
  CONSTRAINT `fk_flags_attach_id_attachments_attach_id` FOREIGN KEY (`attach_id`) REFERENCES `attachments` (`attach_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_flags_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_flags_requestee_id_profiles_userid` FOREIGN KEY (`requestee_id`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE,
  CONSTRAINT `fk_flags_setter_id_profiles_userid` FOREIGN KEY (`setter_id`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE,
  CONSTRAINT `fk_flags_type_id_flagtypes_id` FOREIGN KEY (`type_id`) REFERENCES `flagtypes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flags`
--

LOCK TABLES `flags` WRITE;
/*!40000 ALTER TABLE `flags` DISABLE KEYS */;
INSERT INTO `flags` VALUES (1,2,'+',1,NULL,'2026-11-20 07:42:51','2026-11-20 07:42:51',3,NULL);
/*!40000 ALTER TABLE `flags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flagtypes`
--

DROP TABLE IF EXISTS `flagtypes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `flagtypes` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` mediumtext NOT NULL,
  `cc_list` varchar(200) DEFAULT NULL,
  `target_type` char(1) NOT NULL DEFAULT 'b',
  `is_active` tinyint(4) NOT NULL DEFAULT 1,
  `is_requestable` tinyint(4) NOT NULL DEFAULT 0,
  `is_requesteeble` tinyint(4) NOT NULL DEFAULT 0,
  `is_multiplicable` tinyint(4) NOT NULL DEFAULT 0,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `grant_group_id` mediumint(9) DEFAULT NULL,
  `request_group_id` mediumint(9) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_flagtypes_grant_group_id_groups_id` (`grant_group_id`),
  KEY `fk_flagtypes_request_group_id_groups_id` (`request_group_id`),
  CONSTRAINT `fk_flagtypes_grant_group_id_groups_id` FOREIGN KEY (`grant_group_id`) REFERENCES `groups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_flagtypes_request_group_id_groups_id` FOREIGN KEY (`request_group_id`) REFERENCES `groups` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flagtypes`
--

LOCK TABLES `flagtypes` WRITE;
/*!40000 ALTER TABLE `flagtypes` DISABLE KEYS */;
INSERT INTO `flagtypes` VALUES (1,'seed-review','seed flag type',NULL,'a',1,1,1,1,100,NULL,8);
INSERT INTO `flagtypes` VALUES (2,'seed-blocking','seed bug flag',NULL,'b',1,0,0,0,200,NULL,NULL);
/*!40000 ALTER TABLE `flagtypes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `group_control_map`
--

DROP TABLE IF EXISTS `group_control_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_control_map` (
  `group_id` mediumint(9) NOT NULL,
  `product_id` smallint(6) NOT NULL,
  `entry` tinyint(4) NOT NULL DEFAULT 0,
  `membercontrol` tinyint(4) NOT NULL DEFAULT 0,
  `othercontrol` tinyint(4) NOT NULL DEFAULT 0,
  `canedit` tinyint(4) NOT NULL DEFAULT 0,
  `editcomponents` tinyint(4) NOT NULL DEFAULT 0,
  `editbugs` tinyint(4) NOT NULL DEFAULT 0,
  `canconfirm` tinyint(4) NOT NULL DEFAULT 0,
  UNIQUE KEY `group_control_map_product_id_idx` (`product_id`,`group_id`),
  KEY `group_control_map_group_id_idx` (`group_id`),
  CONSTRAINT `fk_group_control_map_group_id_groups_id` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_group_control_map_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `group_control_map`
--

LOCK TABLES `group_control_map` WRITE;
/*!40000 ALTER TABLE `group_control_map` DISABLE KEYS */;
INSERT INTO `group_control_map` VALUES (15,2,1,2,3,0,0,0,1);
/*!40000 ALTER TABLE `group_control_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `group_group_map`
--

DROP TABLE IF EXISTS `group_group_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_group_map` (
  `member_id` mediumint(9) NOT NULL,
  `grantor_id` mediumint(9) NOT NULL,
  `grant_type` tinyint(4) NOT NULL DEFAULT 0,
  UNIQUE KEY `group_group_map_member_id_idx` (`member_id`,`grantor_id`,`grant_type`),
  KEY `fk_group_group_map_grantor_id_groups_id` (`grantor_id`),
  CONSTRAINT `fk_group_group_map_grantor_id_groups_id` FOREIGN KEY (`grantor_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_group_group_map_member_id_groups_id` FOREIGN KEY (`member_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `group_group_map`
--

LOCK TABLES `group_group_map` WRITE;
/*!40000 ALTER TABLE `group_group_map` DISABLE KEYS */;
INSERT INTO `group_group_map` VALUES (1,1,0);
INSERT INTO `group_group_map` VALUES (1,1,1);
INSERT INTO `group_group_map` VALUES (1,1,2);
INSERT INTO `group_group_map` VALUES (1,2,0);
INSERT INTO `group_group_map` VALUES (1,2,1);
INSERT INTO `group_group_map` VALUES (1,2,2);
INSERT INTO `group_group_map` VALUES (1,3,0);
INSERT INTO `group_group_map` VALUES (1,3,1);
INSERT INTO `group_group_map` VALUES (1,3,2);
INSERT INTO `group_group_map` VALUES (1,4,0);
INSERT INTO `group_group_map` VALUES (1,4,1);
INSERT INTO `group_group_map` VALUES (1,4,2);
INSERT INTO `group_group_map` VALUES (1,5,0);
INSERT INTO `group_group_map` VALUES (1,5,1);
INSERT INTO `group_group_map` VALUES (1,5,2);
INSERT INTO `group_group_map` VALUES (1,6,0);
INSERT INTO `group_group_map` VALUES (1,6,1);
INSERT INTO `group_group_map` VALUES (1,6,2);
INSERT INTO `group_group_map` VALUES (1,7,0);
INSERT INTO `group_group_map` VALUES (1,7,1);
INSERT INTO `group_group_map` VALUES (1,7,2);
INSERT INTO `group_group_map` VALUES (1,8,0);
INSERT INTO `group_group_map` VALUES (1,8,1);
INSERT INTO `group_group_map` VALUES (1,8,2);
INSERT INTO `group_group_map` VALUES (1,9,0);
INSERT INTO `group_group_map` VALUES (1,9,1);
INSERT INTO `group_group_map` VALUES (1,9,2);
INSERT INTO `group_group_map` VALUES (1,10,0);
INSERT INTO `group_group_map` VALUES (1,10,1);
INSERT INTO `group_group_map` VALUES (1,10,2);
INSERT INTO `group_group_map` VALUES (1,11,0);
INSERT INTO `group_group_map` VALUES (1,11,1);
INSERT INTO `group_group_map` VALUES (1,11,2);
INSERT INTO `group_group_map` VALUES (1,12,0);
INSERT INTO `group_group_map` VALUES (1,12,1);
INSERT INTO `group_group_map` VALUES (1,12,2);
INSERT INTO `group_group_map` VALUES (1,13,0);
INSERT INTO `group_group_map` VALUES (1,13,1);
INSERT INTO `group_group_map` VALUES (1,13,2);
INSERT INTO `group_group_map` VALUES (1,14,0);
INSERT INTO `group_group_map` VALUES (1,14,1);
INSERT INTO `group_group_map` VALUES (1,14,2);
INSERT INTO `group_group_map` VALUES (1,15,0);
INSERT INTO `group_group_map` VALUES (1,15,1);
INSERT INTO `group_group_map` VALUES (1,15,2);
INSERT INTO `group_group_map` VALUES (1,16,0);
INSERT INTO `group_group_map` VALUES (1,16,1);
INSERT INTO `group_group_map` VALUES (1,16,2);
INSERT INTO `group_group_map` VALUES (8,11,0);
INSERT INTO `group_group_map` VALUES (10,11,0);
INSERT INTO `group_group_map` VALUES (12,13,0);
INSERT INTO `group_group_map` VALUES (16,15,0);
/*!40000 ALTER TABLE `group_group_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `groups`
--

DROP TABLE IF EXISTS `groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `groups` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` mediumtext NOT NULL,
  `isbuggroup` tinyint(4) NOT NULL,
  `userregexp` tinytext NOT NULL DEFAULT '',
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `icon_url` tinytext DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `groups_name_idx` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `groups`
--

LOCK TABLES `groups` WRITE;
/*!40000 ALTER TABLE `groups` DISABLE KEYS */;
INSERT INTO `groups` VALUES (1,'admin','Administrators',0,'',1,NULL);
INSERT INTO `groups` VALUES (2,'tweakparams','Can change Parameters',0,'',1,NULL);
INSERT INTO `groups` VALUES (3,'editusers','Can edit or disable users',0,'',1,NULL);
INSERT INTO `groups` VALUES (4,'creategroups','Can create and destroy groups',0,'',1,NULL);
INSERT INTO `groups` VALUES (5,'editclassifications','Can create, destroy, and edit classifications',0,'',1,NULL);
INSERT INTO `groups` VALUES (6,'editcomponents','Can create, destroy, and edit components',0,'',1,NULL);
INSERT INTO `groups` VALUES (7,'editkeywords','Can create, destroy, and edit keywords',0,'',1,NULL);
INSERT INTO `groups` VALUES (8,'editbugs','Can edit all bug fields',0,'.*',1,NULL);
INSERT INTO `groups` VALUES (9,'canconfirm','Can confirm a bug or mark it a duplicate',0,'',1,NULL);
INSERT INTO `groups` VALUES (10,'bz_canusewhineatothers','Can configure whine reports for other users',0,'',1,NULL);
INSERT INTO `groups` VALUES (11,'bz_canusewhines','User can configure whine reports for self',0,'',1,NULL);
INSERT INTO `groups` VALUES (12,'bz_sudoers','Can perform actions as other users',0,'',1,NULL);
INSERT INTO `groups` VALUES (13,'bz_sudo_protect','Can not be impersonated by other users',0,'',1,NULL);
INSERT INTO `groups` VALUES (14,'bz_quip_moderators','Can moderate quips',0,'',1,NULL);
INSERT INTO `groups` VALUES (15,'fidelity-insiders','Seed insider group',1,'',1,NULL);
INSERT INTO `groups` VALUES (16,'fidelity-nested','Seed nested member group',1,'',1,NULL);
/*!40000 ALTER TABLE `groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `keyworddefs`
--

DROP TABLE IF EXISTS `keyworddefs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `keyworddefs` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `description` mediumtext NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `keyworddefs_name_idx` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `keyworddefs`
--

LOCK TABLES `keyworddefs` WRITE;
/*!40000 ALTER TABLE `keyworddefs` DISABLE KEYS */;
INSERT INTO `keyworddefs` VALUES (1,'seeded','seed keyword');
/*!40000 ALTER TABLE `keyworddefs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `keywords`
--

DROP TABLE IF EXISTS `keywords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `keywords` (
  `bug_id` mediumint(9) NOT NULL,
  `keywordid` smallint(6) NOT NULL,
  UNIQUE KEY `keywords_bug_id_idx` (`bug_id`,`keywordid`),
  KEY `keywords_keywordid_idx` (`keywordid`),
  CONSTRAINT `fk_keywords_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_keywords_keywordid_keyworddefs_id` FOREIGN KEY (`keywordid`) REFERENCES `keyworddefs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `keywords`
--

LOCK TABLES `keywords` WRITE;
/*!40000 ALTER TABLE `keywords` DISABLE KEYS */;
INSERT INTO `keywords` VALUES (1,1);
/*!40000 ALTER TABLE `keywords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `login_failure`
--

DROP TABLE IF EXISTS `login_failure`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `login_failure` (
  `user_id` mediumint(9) NOT NULL,
  `login_time` datetime NOT NULL,
  `ip_addr` varchar(40) NOT NULL,
  KEY `login_failure_user_id_idx` (`user_id`),
  CONSTRAINT `fk_login_failure_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `login_failure`
--

LOCK TABLES `login_failure` WRITE;
/*!40000 ALTER TABLE `login_failure` DISABLE KEYS */;
/*!40000 ALTER TABLE `login_failure` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logincookies`
--

DROP TABLE IF EXISTS `logincookies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `logincookies` (
  `cookie` varchar(16) NOT NULL,
  `userid` mediumint(9) NOT NULL,
  `ipaddr` varchar(40) DEFAULT NULL,
  `lastused` datetime NOT NULL,
  PRIMARY KEY (`cookie`),
  KEY `logincookies_lastused_idx` (`lastused`),
  KEY `fk_logincookies_userid_profiles_userid` (`userid`),
  CONSTRAINT `fk_logincookies_userid_profiles_userid` FOREIGN KEY (`userid`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logincookies`
--

LOCK TABLES `logincookies` WRITE;
/*!40000 ALTER TABLE `logincookies` DISABLE KEYS */;
/*!40000 ALTER TABLE `logincookies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `longdescs`
--

DROP TABLE IF EXISTS `longdescs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `longdescs` (
  `comment_id` int(11) NOT NULL AUTO_INCREMENT,
  `bug_id` mediumint(9) NOT NULL,
  `who` mediumint(9) NOT NULL,
  `bug_when` datetime NOT NULL,
  `work_time` decimal(7,2) NOT NULL DEFAULT 0.00,
  `thetext` mediumtext NOT NULL,
  `isprivate` tinyint(4) NOT NULL DEFAULT 0,
  `already_wrapped` tinyint(4) NOT NULL DEFAULT 0,
  `type` smallint(6) NOT NULL DEFAULT 0,
  `extra_data` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`comment_id`),
  KEY `longdescs_bug_id_idx` (`bug_id`,`work_time`),
  KEY `longdescs_who_idx` (`who`,`bug_id`),
  KEY `longdescs_bug_when_idx` (`bug_when`),
  CONSTRAINT `fk_longdescs_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_longdescs_who_profiles_userid` FOREIGN KEY (`who`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `longdescs`
--

LOCK TABLES `longdescs` WRITE;
/*!40000 ALTER TABLE `longdescs` DISABLE KEYS */;
INSERT INTO `longdescs` VALUES (1,1,3,'2026-11-20 07:40:47',0.00,'description of seed bug 1',0,0,0,NULL);
INSERT INTO `longdescs` VALUES (2,1,3,'2026-11-20 07:40:47',1.50,'insider work note',1,0,0,NULL);
INSERT INTO `longdescs` VALUES (3,1,3,'2026-11-20 07:40:47',0.25,'time-tracking note',0,0,0,NULL);
INSERT INTO `longdescs` VALUES (4,2,3,'2026-11-20 07:40:47',0.00,'description of seed bug 2',0,0,0,NULL);
INSERT INTO `longdescs` VALUES (5,3,3,'2026-11-20 07:40:47',0.00,'description of seed bug 3',0,0,0,NULL);
INSERT INTO `longdescs` VALUES (6,3,3,'2026-11-20 07:40:47',0.00,'',0,0,1,'1');
INSERT INTO `longdescs` VALUES (7,1,3,'2026-11-20 07:40:47',0.00,'',0,0,2,'3');
/*!40000 ALTER TABLE `longdescs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `longdescs_tags`
--

DROP TABLE IF EXISTS `longdescs_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `longdescs_tags` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `comment_id` int(11) DEFAULT NULL,
  `tag` varchar(24) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `longdescs_tags_idx` (`comment_id`,`tag`),
  CONSTRAINT `fk_longdescs_tags_comment_id_longdescs_comment_id` FOREIGN KEY (`comment_id`) REFERENCES `longdescs` (`comment_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `longdescs_tags`
--

LOCK TABLES `longdescs_tags` WRITE;
/*!40000 ALTER TABLE `longdescs_tags` DISABLE KEYS */;
/*!40000 ALTER TABLE `longdescs_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `longdescs_tags_activity`
--

DROP TABLE IF EXISTS `longdescs_tags_activity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `longdescs_tags_activity` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `bug_id` mediumint(9) NOT NULL,
  `comment_id` int(11) DEFAULT NULL,
  `who` mediumint(9) NOT NULL,
  `bug_when` datetime NOT NULL,
  `added` varchar(24) DEFAULT NULL,
  `removed` varchar(24) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `longdescs_tags_activity_bug_id_idx` (`bug_id`),
  KEY `fk_longdescs_tags_activity_who_profiles_userid` (`who`),
  KEY `fk_longdescs_tags_activity_comment_id_longdescs_comment_id` (`comment_id`),
  CONSTRAINT `fk_longdescs_tags_activity_bug_id_bugs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `bugs` (`bug_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_longdescs_tags_activity_comment_id_longdescs_comment_id` FOREIGN KEY (`comment_id`) REFERENCES `longdescs` (`comment_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_longdescs_tags_activity_who_profiles_userid` FOREIGN KEY (`who`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `longdescs_tags_activity`
--

LOCK TABLES `longdescs_tags_activity` WRITE;
/*!40000 ALTER TABLE `longdescs_tags_activity` DISABLE KEYS */;
/*!40000 ALTER TABLE `longdescs_tags_activity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `longdescs_tags_weights`
--

DROP TABLE IF EXISTS `longdescs_tags_weights`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `longdescs_tags_weights` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `tag` varchar(24) NOT NULL,
  `weight` mediumint(9) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `longdescs_tags_weights_tag_idx` (`tag`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `longdescs_tags_weights`
--

LOCK TABLES `longdescs_tags_weights` WRITE;
/*!40000 ALTER TABLE `longdescs_tags_weights` DISABLE KEYS */;
/*!40000 ALTER TABLE `longdescs_tags_weights` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mail_staging`
--

DROP TABLE IF EXISTS `mail_staging`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `mail_staging` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `message` longblob NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mail_staging`
--

LOCK TABLES `mail_staging` WRITE;
/*!40000 ALTER TABLE `mail_staging` DISABLE KEYS */;
/*!40000 ALTER TABLE `mail_staging` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `milestones`
--

DROP TABLE IF EXISTS `milestones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `milestones` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `product_id` smallint(6) NOT NULL,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `milestones_product_id_idx` (`product_id`,`value`),
  CONSTRAINT `fk_milestones_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `milestones`
--

LOCK TABLES `milestones` WRITE;
/*!40000 ALTER TABLE `milestones` DISABLE KEYS */;
INSERT INTO `milestones` VALUES (1,1,'---',0,1);
INSERT INTO `milestones` VALUES (2,2,'---',0,1);
INSERT INTO `milestones` VALUES (3,2,'M1',0,1);
/*!40000 ALTER TABLE `milestones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `namedqueries`
--

DROP TABLE IF EXISTS `namedqueries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `namedqueries` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `userid` mediumint(9) NOT NULL,
  `name` varchar(64) NOT NULL,
  `query` mediumtext NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `namedqueries_userid_idx` (`userid`,`name`),
  CONSTRAINT `fk_namedqueries_userid_profiles_userid` FOREIGN KEY (`userid`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `namedqueries`
--

LOCK TABLES `namedqueries` WRITE;
/*!40000 ALTER TABLE `namedqueries` DISABLE KEYS */;
INSERT INTO `namedqueries` VALUES (1,3,'Seed open bugs','bug_status=CONFIRMED;product=Fidelity%20Product');
/*!40000 ALTER TABLE `namedqueries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `namedqueries_link_in_footer`
--

DROP TABLE IF EXISTS `namedqueries_link_in_footer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `namedqueries_link_in_footer` (
  `namedquery_id` mediumint(9) NOT NULL,
  `user_id` mediumint(9) NOT NULL,
  UNIQUE KEY `namedqueries_link_in_footer_id_idx` (`namedquery_id`,`user_id`),
  KEY `namedqueries_link_in_footer_userid_idx` (`user_id`),
  CONSTRAINT `fk_namedqueries_link_in_footer_namedquery_id_namedqueries_id` FOREIGN KEY (`namedquery_id`) REFERENCES `namedqueries` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_namedqueries_link_in_footer_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `namedqueries_link_in_footer`
--

LOCK TABLES `namedqueries_link_in_footer` WRITE;
/*!40000 ALTER TABLE `namedqueries_link_in_footer` DISABLE KEYS */;
INSERT INTO `namedqueries_link_in_footer` VALUES (1,5);
/*!40000 ALTER TABLE `namedqueries_link_in_footer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `namedquery_group_map`
--

DROP TABLE IF EXISTS `namedquery_group_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `namedquery_group_map` (
  `namedquery_id` mediumint(9) NOT NULL,
  `group_id` mediumint(9) NOT NULL,
  UNIQUE KEY `namedquery_group_map_namedquery_id_idx` (`namedquery_id`),
  KEY `namedquery_group_map_group_id_idx` (`group_id`),
  CONSTRAINT `fk_namedquery_group_map_group_id_groups_id` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_namedquery_group_map_namedquery_id_namedqueries_id` FOREIGN KEY (`namedquery_id`) REFERENCES `namedqueries` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `namedquery_group_map`
--

LOCK TABLES `namedquery_group_map` WRITE;
/*!40000 ALTER TABLE `namedquery_group_map` DISABLE KEYS */;
INSERT INTO `namedquery_group_map` VALUES (1,8);
/*!40000 ALTER TABLE `namedquery_group_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `op_sys`
--

DROP TABLE IF EXISTS `op_sys`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `op_sys` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `op_sys_value_idx` (`value`),
  KEY `op_sys_sortkey_idx` (`sortkey`,`value`),
  KEY `op_sys_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `op_sys`
--

LOCK TABLES `op_sys` WRITE;
/*!40000 ALTER TABLE `op_sys` DISABLE KEYS */;
INSERT INTO `op_sys` VALUES (1,'All',100,1,NULL);
INSERT INTO `op_sys` VALUES (2,'Windows',200,1,NULL);
INSERT INTO `op_sys` VALUES (3,'Mac OS',300,1,NULL);
INSERT INTO `op_sys` VALUES (4,'Linux',400,1,NULL);
INSERT INTO `op_sys` VALUES (5,'Other',500,1,NULL);
/*!40000 ALTER TABLE `op_sys` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `priority`
--

DROP TABLE IF EXISTS `priority`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `priority` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `priority_value_idx` (`value`),
  KEY `priority_sortkey_idx` (`sortkey`,`value`),
  KEY `priority_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `priority`
--

LOCK TABLES `priority` WRITE;
/*!40000 ALTER TABLE `priority` DISABLE KEYS */;
INSERT INTO `priority` VALUES (1,'Highest',100,1,NULL);
INSERT INTO `priority` VALUES (2,'High',200,1,NULL);
INSERT INTO `priority` VALUES (3,'Normal',300,1,NULL);
INSERT INTO `priority` VALUES (4,'Low',400,1,NULL);
INSERT INTO `priority` VALUES (5,'Lowest',500,1,NULL);
INSERT INTO `priority` VALUES (6,'---',600,1,NULL);
/*!40000 ALTER TABLE `priority` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `classification_id` smallint(6) NOT NULL DEFAULT 1,
  `description` mediumtext NOT NULL,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `defaultmilestone` varchar(64) NOT NULL DEFAULT '---',
  `allows_unconfirmed` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_name_idx` (`name`),
  KEY `fk_products_classification_id_classifications_id` (`classification_id`),
  CONSTRAINT `fk_products_classification_id_classifications_id` FOREIGN KEY (`classification_id`) REFERENCES `classifications` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'TestProduct',1,'This is a test product. This ought to be blown away and replaced with real stuff in a finished installation of bugzilla.',1,'---',1);
INSERT INTO `products` VALUES (2,'Fidelity Product',2,'seed product',1,'---',1);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profile_search`
--

DROP TABLE IF EXISTS `profile_search`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `profile_search` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` mediumint(9) NOT NULL,
  `bug_list` mediumtext NOT NULL,
  `list_order` mediumtext DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `profile_search_user_id_idx` (`user_id`),
  CONSTRAINT `fk_profile_search_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profile_search`
--

LOCK TABLES `profile_search` WRITE;
/*!40000 ALTER TABLE `profile_search` DISABLE KEYS */;
/*!40000 ALTER TABLE `profile_search` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profile_setting`
--

DROP TABLE IF EXISTS `profile_setting`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `profile_setting` (
  `user_id` mediumint(9) NOT NULL,
  `setting_name` varchar(32) NOT NULL,
  `setting_value` varchar(32) NOT NULL,
  UNIQUE KEY `profile_setting_value_unique_idx` (`user_id`,`setting_name`),
  KEY `fk_profile_setting_setting_name_setting_name` (`setting_name`),
  CONSTRAINT `fk_profile_setting_setting_name_setting_name` FOREIGN KEY (`setting_name`) REFERENCES `setting` (`name`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_profile_setting_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profile_setting`
--

LOCK TABLES `profile_setting` WRITE;
/*!40000 ALTER TABLE `profile_setting` DISABLE KEYS */;
INSERT INTO `profile_setting` VALUES (4,'post_bug_submit_action','same_bug');
INSERT INTO `profile_setting` VALUES (5,'comment_sort_order','newest_to_oldest');
/*!40000 ALTER TABLE `profile_setting` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profiles`
--

DROP TABLE IF EXISTS `profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `profiles` (
  `userid` mediumint(9) NOT NULL AUTO_INCREMENT,
  `login_name` varchar(255) NOT NULL,
  `cryptpassword` varchar(128) DEFAULT NULL,
  `realname` varchar(255) NOT NULL DEFAULT '',
  `disabledtext` mediumtext NOT NULL DEFAULT '',
  `disable_mail` tinyint(4) NOT NULL DEFAULT 0,
  `mybugslink` tinyint(4) NOT NULL DEFAULT 1,
  `extern_id` varchar(64) DEFAULT NULL,
  `is_enabled` tinyint(4) NOT NULL DEFAULT 1,
  `last_seen_date` datetime DEFAULT NULL,
  PRIMARY KEY (`userid`),
  UNIQUE KEY `profiles_login_name_idx` (`login_name`),
  UNIQUE KEY `profiles_extern_id_idx` (`extern_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profiles`
--

LOCK TABLES `profiles` WRITE;
/*!40000 ALTER TABLE `profiles` DISABLE KEYS */;
INSERT INTO `profiles` VALUES (2,'admin@bugzilla.test','3rjqP01N,5/si2GAVmCqEoww+FP9N+MWSZkmKHpnRP6tjv9WOcW8{SHA-256}','Test Admin','',0,1,NULL,1,NULL);
INSERT INTO `profiles` VALUES (3,'bz-admin@example.com','bQIjJV7K,tRH3HVHEHeJeaL25tB+wqPcG0D4kV6ZwviJzAmPByTU{SHA-256}','Seed Admin','',0,1,NULL,1,NULL);
INSERT INTO `profiles` VALUES (4,'alice@example.com','QXbHA93Q,eqFxtSSKEYIKnGEFVii9N79bJrGLW1T7b9flBWzuzBM{SHA-256}','Alice Seed','',0,1,NULL,1,NULL);
INSERT INTO `profiles` VALUES (5,'bob@example.com','DpZsVSlV,79lvF7UHbI5kfB5/q8wbNeeHgX+VIopbwxaB+uHOIvU{SHA-256}','Bob Seed','',0,1,NULL,1,NULL);
INSERT INTO `profiles` VALUES (6,'carol@example.com','quDuOnOg,Y6DZULi8RVmNOPOCH5VIb6JQIqWlrgVHbbpdbPoE4N8{SHA-256}','Carol Seed','',0,1,NULL,1,NULL);
/*!40000 ALTER TABLE `profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profiles_activity`
--

DROP TABLE IF EXISTS `profiles_activity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `profiles_activity` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `userid` mediumint(9) NOT NULL,
  `who` mediumint(9) NOT NULL,
  `profiles_when` datetime NOT NULL,
  `fieldid` mediumint(9) NOT NULL,
  `oldvalue` tinytext DEFAULT NULL,
  `newvalue` tinytext DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `profiles_activity_userid_idx` (`userid`),
  KEY `profiles_activity_profiles_when_idx` (`profiles_when`),
  KEY `profiles_activity_fieldid_idx` (`fieldid`),
  KEY `fk_profiles_activity_who_profiles_userid` (`who`),
  CONSTRAINT `fk_profiles_activity_fieldid_fielddefs_id` FOREIGN KEY (`fieldid`) REFERENCES `fielddefs` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_profiles_activity_userid_profiles_userid` FOREIGN KEY (`userid`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_profiles_activity_who_profiles_userid` FOREIGN KEY (`who`) REFERENCES `profiles` (`userid`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profiles_activity`
--

LOCK TABLES `profiles_activity` WRITE;
/*!40000 ALTER TABLE `profiles_activity` DISABLE KEYS */;
INSERT INTO `profiles_activity` VALUES (1,2,2,'2026-11-20 07:39:24',33,NULL,'2026-11-20 07:39:24');
INSERT INTO `profiles_activity` VALUES (2,3,3,'2026-11-20 07:40:06',33,NULL,'2026-11-20 07:40:06');
INSERT INTO `profiles_activity` VALUES (3,4,4,'2026-11-20 07:40:06',33,NULL,'2026-11-20 07:40:06');
INSERT INTO `profiles_activity` VALUES (4,5,5,'2026-11-20 07:40:06',33,NULL,'2026-11-20 07:40:06');
INSERT INTO `profiles_activity` VALUES (5,6,6,'2026-11-20 07:40:06',33,NULL,'2026-11-20 07:40:06');
/*!40000 ALTER TABLE `profiles_activity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quips`
--

DROP TABLE IF EXISTS `quips`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `quips` (
  `quipid` mediumint(9) NOT NULL AUTO_INCREMENT,
  `userid` mediumint(9) DEFAULT NULL,
  `quip` varchar(512) NOT NULL,
  `approved` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`quipid`),
  KEY `fk_quips_userid_profiles_userid` (`userid`),
  CONSTRAINT `fk_quips_userid_profiles_userid` FOREIGN KEY (`userid`) REFERENCES `profiles` (`userid`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quips`
--

LOCK TABLES `quips` WRITE;
/*!40000 ALTER TABLE `quips` DISABLE KEYS */;
INSERT INTO `quips` VALUES (1,4,'seed quip one',1);
/*!40000 ALTER TABLE `quips` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rep_platform`
--

DROP TABLE IF EXISTS `rep_platform`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rep_platform` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rep_platform_value_idx` (`value`),
  KEY `rep_platform_sortkey_idx` (`sortkey`,`value`),
  KEY `rep_platform_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rep_platform`
--

LOCK TABLES `rep_platform` WRITE;
/*!40000 ALTER TABLE `rep_platform` DISABLE KEYS */;
INSERT INTO `rep_platform` VALUES (1,'All',100,1,NULL);
INSERT INTO `rep_platform` VALUES (2,'PC',200,1,NULL);
INSERT INTO `rep_platform` VALUES (3,'Macintosh',300,1,NULL);
INSERT INTO `rep_platform` VALUES (4,'Other',400,1,NULL);
/*!40000 ALTER TABLE `rep_platform` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `user_id` mediumint(9) NOT NULL,
  `name` varchar(64) NOT NULL,
  `query` mediumtext NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `reports_user_id_idx` (`user_id`,`name`),
  CONSTRAINT `fk_reports_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resolution`
--

DROP TABLE IF EXISTS `resolution`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `resolution` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  `visibility_value_id` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `resolution_value_idx` (`value`),
  KEY `resolution_sortkey_idx` (`sortkey`,`value`),
  KEY `resolution_visibility_value_id_idx` (`visibility_value_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resolution`
--

LOCK TABLES `resolution` WRITE;
/*!40000 ALTER TABLE `resolution` DISABLE KEYS */;
INSERT INTO `resolution` VALUES (1,'',100,1,NULL);
INSERT INTO `resolution` VALUES (2,'FIXED',200,1,NULL);
INSERT INTO `resolution` VALUES (3,'INVALID',300,1,NULL);
INSERT INTO `resolution` VALUES (4,'WONTFIX',400,1,NULL);
INSERT INTO `resolution` VALUES (5,'DUPLICATE',500,1,NULL);
INSERT INTO `resolution` VALUES (6,'WORKSFORME',600,1,NULL);
/*!40000 ALTER TABLE `resolution` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `series`
--

DROP TABLE IF EXISTS `series`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `series` (
  `series_id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `creator` mediumint(9) DEFAULT NULL,
  `category` smallint(6) NOT NULL,
  `subcategory` smallint(6) NOT NULL,
  `name` varchar(64) NOT NULL,
  `frequency` smallint(6) NOT NULL,
  `query` mediumtext NOT NULL,
  `is_public` tinyint(4) NOT NULL DEFAULT 0,
  PRIMARY KEY (`series_id`),
  UNIQUE KEY `series_category_idx` (`category`,`subcategory`,`name`),
  KEY `series_creator_idx` (`creator`),
  KEY `fk_series_subcategory_series_categories_id` (`subcategory`),
  CONSTRAINT `fk_series_category_series_categories_id` FOREIGN KEY (`category`) REFERENCES `series_categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_series_creator_profiles_userid` FOREIGN KEY (`creator`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_series_subcategory_series_categories_id` FOREIGN KEY (`subcategory`) REFERENCES `series_categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `series`
--

LOCK TABLES `series` WRITE;
/*!40000 ALTER TABLE `series` DISABLE KEYS */;
INSERT INTO `series` VALUES (1,4,1,2,'Seed series',1,'bug_status=CONFIRMED',1);
/*!40000 ALTER TABLE `series` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `series_categories`
--

DROP TABLE IF EXISTS `series_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `series_categories` (
  `id` smallint(6) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `series_categories_name_idx` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `series_categories`
--

LOCK TABLES `series_categories` WRITE;
/*!40000 ALTER TABLE `series_categories` DISABLE KEYS */;
INSERT INTO `series_categories` VALUES (1,'Seed Category');
INSERT INTO `series_categories` VALUES (2,'Seed Subcategory');
/*!40000 ALTER TABLE `series_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `series_data`
--

DROP TABLE IF EXISTS `series_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `series_data` (
  `series_id` mediumint(9) NOT NULL,
  `series_date` datetime NOT NULL,
  `series_value` mediumint(9) NOT NULL,
  UNIQUE KEY `series_data_series_id_idx` (`series_id`,`series_date`),
  CONSTRAINT `fk_series_data_series_id_series_series_id` FOREIGN KEY (`series_id`) REFERENCES `series` (`series_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `series_data`
--

LOCK TABLES `series_data` WRITE;
/*!40000 ALTER TABLE `series_data` DISABLE KEYS */;
/*!40000 ALTER TABLE `series_data` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `setting`
--

DROP TABLE IF EXISTS `setting`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `setting` (
  `name` varchar(32) NOT NULL,
  `default_value` varchar(32) NOT NULL,
  `is_enabled` tinyint(4) NOT NULL DEFAULT 1,
  `subclass` varchar(32) DEFAULT NULL,
  PRIMARY KEY (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `setting`
--

LOCK TABLES `setting` WRITE;
/*!40000 ALTER TABLE `setting` DISABLE KEYS */;
INSERT INTO `setting` VALUES ('bugmail_new_prefix','on',1,NULL);
INSERT INTO `setting` VALUES ('comment_box_position','before_comments',1,NULL);
INSERT INTO `setting` VALUES ('comment_sort_order','oldest_to_newest',1,NULL);
INSERT INTO `setting` VALUES ('csv_colsepchar',',',1,NULL);
INSERT INTO `setting` VALUES ('display_quips','on',1,NULL);
INSERT INTO `setting` VALUES ('email_format','html',1,NULL);
INSERT INTO `setting` VALUES ('lang','en',1,'Lang');
INSERT INTO `setting` VALUES ('possible_duplicates','on',1,NULL);
INSERT INTO `setting` VALUES ('post_bug_submit_action','next_bug',1,NULL);
INSERT INTO `setting` VALUES ('quicksearch_fulltext','on',1,NULL);
INSERT INTO `setting` VALUES ('quote_replies','quoted_reply',1,NULL);
INSERT INTO `setting` VALUES ('requestee_cc','on',1,NULL);
INSERT INTO `setting` VALUES ('skin','Dusk',1,'Skin');
INSERT INTO `setting` VALUES ('state_addselfcc','cc_unless_role',1,NULL);
INSERT INTO `setting` VALUES ('timezone','local',1,'Timezone');
INSERT INTO `setting` VALUES ('zoom_textareas','on',1,NULL);
/*!40000 ALTER TABLE `setting` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `setting_value`
--

DROP TABLE IF EXISTS `setting_value`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `setting_value` (
  `name` varchar(32) NOT NULL,
  `value` varchar(32) NOT NULL,
  `sortindex` smallint(6) NOT NULL,
  UNIQUE KEY `setting_value_nv_unique_idx` (`name`,`value`),
  UNIQUE KEY `setting_value_ns_unique_idx` (`name`,`sortindex`),
  CONSTRAINT `fk_setting_value_name_setting_name` FOREIGN KEY (`name`) REFERENCES `setting` (`name`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `setting_value`
--

LOCK TABLES `setting_value` WRITE;
/*!40000 ALTER TABLE `setting_value` DISABLE KEYS */;
INSERT INTO `setting_value` VALUES ('bugmail_new_prefix','on',5);
INSERT INTO `setting_value` VALUES ('bugmail_new_prefix','off',10);
INSERT INTO `setting_value` VALUES ('comment_box_position','before_comments',5);
INSERT INTO `setting_value` VALUES ('comment_box_position','after_comments',10);
INSERT INTO `setting_value` VALUES ('comment_sort_order','oldest_to_newest',5);
INSERT INTO `setting_value` VALUES ('comment_sort_order','newest_to_oldest',10);
INSERT INTO `setting_value` VALUES ('comment_sort_order','newest_to_oldest_desc_first',15);
INSERT INTO `setting_value` VALUES ('csv_colsepchar',',',5);
INSERT INTO `setting_value` VALUES ('csv_colsepchar',';',10);
INSERT INTO `setting_value` VALUES ('display_quips','on',5);
INSERT INTO `setting_value` VALUES ('display_quips','off',10);
INSERT INTO `setting_value` VALUES ('email_format','html',5);
INSERT INTO `setting_value` VALUES ('email_format','text_only',10);
INSERT INTO `setting_value` VALUES ('possible_duplicates','on',5);
INSERT INTO `setting_value` VALUES ('possible_duplicates','off',10);
INSERT INTO `setting_value` VALUES ('post_bug_submit_action','next_bug',5);
INSERT INTO `setting_value` VALUES ('post_bug_submit_action','same_bug',10);
INSERT INTO `setting_value` VALUES ('post_bug_submit_action','nothing',15);
INSERT INTO `setting_value` VALUES ('quicksearch_fulltext','on',5);
INSERT INTO `setting_value` VALUES ('quicksearch_fulltext','off',10);
INSERT INTO `setting_value` VALUES ('quote_replies','quoted_reply',5);
INSERT INTO `setting_value` VALUES ('quote_replies','simple_reply',10);
INSERT INTO `setting_value` VALUES ('quote_replies','off',15);
INSERT INTO `setting_value` VALUES ('requestee_cc','on',5);
INSERT INTO `setting_value` VALUES ('requestee_cc','off',10);
INSERT INTO `setting_value` VALUES ('state_addselfcc','always',5);
INSERT INTO `setting_value` VALUES ('state_addselfcc','never',10);
INSERT INTO `setting_value` VALUES ('state_addselfcc','cc_unless_role',15);
INSERT INTO `setting_value` VALUES ('zoom_textareas','on',5);
INSERT INTO `setting_value` VALUES ('zoom_textareas','off',10);
/*!40000 ALTER TABLE `setting_value` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `status_workflow`
--

DROP TABLE IF EXISTS `status_workflow`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `status_workflow` (
  `old_status` smallint(6) DEFAULT NULL,
  `new_status` smallint(6) NOT NULL,
  `require_comment` tinyint(4) NOT NULL DEFAULT 0,
  UNIQUE KEY `status_workflow_idx` (`old_status`,`new_status`),
  KEY `fk_status_workflow_new_status_bug_status_id` (`new_status`),
  CONSTRAINT `fk_status_workflow_new_status_bug_status_id` FOREIGN KEY (`new_status`) REFERENCES `bug_status` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_status_workflow_old_status_bug_status_id` FOREIGN KEY (`old_status`) REFERENCES `bug_status` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `status_workflow`
--

LOCK TABLES `status_workflow` WRITE;
/*!40000 ALTER TABLE `status_workflow` DISABLE KEYS */;
INSERT INTO `status_workflow` VALUES (NULL,1,0);
INSERT INTO `status_workflow` VALUES (NULL,2,0);
INSERT INTO `status_workflow` VALUES (NULL,3,0);
INSERT INTO `status_workflow` VALUES (1,2,0);
INSERT INTO `status_workflow` VALUES (1,3,0);
INSERT INTO `status_workflow` VALUES (1,4,0);
INSERT INTO `status_workflow` VALUES (2,3,0);
INSERT INTO `status_workflow` VALUES (2,4,0);
INSERT INTO `status_workflow` VALUES (3,2,0);
INSERT INTO `status_workflow` VALUES (3,4,0);
INSERT INTO `status_workflow` VALUES (4,1,0);
INSERT INTO `status_workflow` VALUES (4,2,0);
INSERT INTO `status_workflow` VALUES (4,5,0);
INSERT INTO `status_workflow` VALUES (5,1,0);
INSERT INTO `status_workflow` VALUES (5,2,0);
/*!40000 ALTER TABLE `status_workflow` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tag`
--

DROP TABLE IF EXISTS `tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tag` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `user_id` mediumint(9) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tag_user_id_idx` (`user_id`,`name`),
  CONSTRAINT `fk_tag_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tag`
--

LOCK TABLES `tag` WRITE;
/*!40000 ALTER TABLE `tag` DISABLE KEYS */;
/*!40000 ALTER TABLE `tag` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tokens`
--

DROP TABLE IF EXISTS `tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tokens` (
  `userid` mediumint(9) DEFAULT NULL,
  `issuedate` datetime NOT NULL,
  `token` varchar(16) NOT NULL,
  `tokentype` varchar(16) NOT NULL,
  `eventdata` tinytext DEFAULT NULL,
  PRIMARY KEY (`token`),
  KEY `tokens_userid_idx` (`userid`),
  CONSTRAINT `fk_tokens_userid_profiles_userid` FOREIGN KEY (`userid`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tokens`
--

LOCK TABLES `tokens` WRITE;
/*!40000 ALTER TABLE `tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ts_error`
--

DROP TABLE IF EXISTS `ts_error`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ts_error` (
  `error_time` int(11) NOT NULL,
  `jobid` int(11) NOT NULL,
  `message` varchar(255) NOT NULL,
  `funcid` int(11) NOT NULL DEFAULT 0,
  KEY `ts_error_funcid_idx` (`funcid`,`error_time`),
  KEY `ts_error_error_time_idx` (`error_time`),
  KEY `ts_error_jobid_idx` (`jobid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ts_error`
--

LOCK TABLES `ts_error` WRITE;
/*!40000 ALTER TABLE `ts_error` DISABLE KEYS */;
/*!40000 ALTER TABLE `ts_error` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ts_exitstatus`
--

DROP TABLE IF EXISTS `ts_exitstatus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ts_exitstatus` (
  `jobid` int(11) NOT NULL AUTO_INCREMENT,
  `funcid` int(11) NOT NULL DEFAULT 0,
  `status` smallint(6) DEFAULT NULL,
  `completion_time` int(11) DEFAULT NULL,
  `delete_after` int(11) DEFAULT NULL,
  PRIMARY KEY (`jobid`),
  KEY `ts_exitstatus_funcid_idx` (`funcid`),
  KEY `ts_exitstatus_delete_after_idx` (`delete_after`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ts_exitstatus`
--

LOCK TABLES `ts_exitstatus` WRITE;
/*!40000 ALTER TABLE `ts_exitstatus` DISABLE KEYS */;
/*!40000 ALTER TABLE `ts_exitstatus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ts_funcmap`
--

DROP TABLE IF EXISTS `ts_funcmap`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ts_funcmap` (
  `funcid` int(11) NOT NULL AUTO_INCREMENT,
  `funcname` varchar(255) NOT NULL,
  PRIMARY KEY (`funcid`),
  UNIQUE KEY `ts_funcmap_funcname_idx` (`funcname`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ts_funcmap`
--

LOCK TABLES `ts_funcmap` WRITE;
/*!40000 ALTER TABLE `ts_funcmap` DISABLE KEYS */;
/*!40000 ALTER TABLE `ts_funcmap` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ts_job`
--

DROP TABLE IF EXISTS `ts_job`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ts_job` (
  `jobid` int(11) NOT NULL AUTO_INCREMENT,
  `funcid` int(11) NOT NULL,
  `arg` longblob DEFAULT NULL,
  `uniqkey` varchar(255) DEFAULT NULL,
  `insert_time` int(11) DEFAULT NULL,
  `run_after` int(11) NOT NULL,
  `grabbed_until` int(11) NOT NULL,
  `priority` smallint(6) DEFAULT NULL,
  `coalesce` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`jobid`),
  UNIQUE KEY `ts_job_funcid_idx` (`funcid`,`uniqkey`),
  KEY `ts_job_run_after_idx` (`run_after`,`funcid`),
  KEY `ts_job_coalesce_idx` (`coalesce`,`funcid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ts_job`
--

LOCK TABLES `ts_job` WRITE;
/*!40000 ALTER TABLE `ts_job` DISABLE KEYS */;
/*!40000 ALTER TABLE `ts_job` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ts_note`
--

DROP TABLE IF EXISTS `ts_note`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ts_note` (
  `jobid` int(11) NOT NULL,
  `notekey` varchar(255) DEFAULT NULL,
  `value` longblob DEFAULT NULL,
  UNIQUE KEY `ts_note_jobid_idx` (`jobid`,`notekey`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=DYNAMIC;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ts_note`
--

LOCK TABLES `ts_note` WRITE;
/*!40000 ALTER TABLE `ts_note` DISABLE KEYS */;
/*!40000 ALTER TABLE `ts_note` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_api_keys`
--

DROP TABLE IF EXISTS `user_api_keys`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_api_keys` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` mediumint(9) NOT NULL,
  `api_key` varchar(40) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `revoked` tinyint(4) NOT NULL DEFAULT 0,
  `last_used` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_api_keys_api_key_idx` (`api_key`),
  KEY `user_api_keys_user_id_idx` (`user_id`),
  CONSTRAINT `fk_user_api_keys_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_api_keys`
--

LOCK TABLES `user_api_keys` WRITE;
/*!40000 ALTER TABLE `user_api_keys` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_api_keys` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_group_map`
--

DROP TABLE IF EXISTS `user_group_map`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_group_map` (
  `user_id` mediumint(9) NOT NULL,
  `group_id` mediumint(9) NOT NULL,
  `isbless` tinyint(4) NOT NULL DEFAULT 0,
  `grant_type` tinyint(4) NOT NULL DEFAULT 0,
  UNIQUE KEY `user_group_map_user_id_idx` (`user_id`,`group_id`,`grant_type`,`isbless`),
  KEY `fk_user_group_map_group_id_groups_id` (`group_id`),
  CONSTRAINT `fk_user_group_map_group_id_groups_id` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_user_group_map_user_id_profiles_userid` FOREIGN KEY (`user_id`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_group_map`
--

LOCK TABLES `user_group_map` WRITE;
/*!40000 ALTER TABLE `user_group_map` DISABLE KEYS */;
INSERT INTO `user_group_map` VALUES (2,1,0,0);
INSERT INTO `user_group_map` VALUES (2,1,1,0);
INSERT INTO `user_group_map` VALUES (2,3,0,0);
INSERT INTO `user_group_map` VALUES (2,8,0,2);
INSERT INTO `user_group_map` VALUES (3,1,0,0);
INSERT INTO `user_group_map` VALUES (3,8,0,2);
INSERT INTO `user_group_map` VALUES (3,15,0,0);
INSERT INTO `user_group_map` VALUES (4,8,0,0);
INSERT INTO `user_group_map` VALUES (4,8,0,2);
INSERT INTO `user_group_map` VALUES (4,15,0,0);
INSERT INTO `user_group_map` VALUES (5,8,0,0);
INSERT INTO `user_group_map` VALUES (5,8,0,2);
INSERT INTO `user_group_map` VALUES (5,15,0,0);
INSERT INTO `user_group_map` VALUES (5,16,0,0);
INSERT INTO `user_group_map` VALUES (6,8,0,2);
INSERT INTO `user_group_map` VALUES (6,15,0,0);
/*!40000 ALTER TABLE `user_group_map` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `versions`
--

DROP TABLE IF EXISTS `versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `versions` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `value` varchar(64) NOT NULL,
  `product_id` smallint(6) NOT NULL,
  `isactive` tinyint(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `versions_product_id_idx` (`product_id`,`value`),
  CONSTRAINT `fk_versions_product_id_products_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `versions`
--

LOCK TABLES `versions` WRITE;
/*!40000 ALTER TABLE `versions` DISABLE KEYS */;
INSERT INTO `versions` VALUES (1,'unspecified',1,1);
INSERT INTO `versions` VALUES (2,'1.0',2,1);
INSERT INTO `versions` VALUES (3,'2.0-dev',2,1);
/*!40000 ALTER TABLE `versions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `watch`
--

DROP TABLE IF EXISTS `watch`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `watch` (
  `watcher` mediumint(9) NOT NULL,
  `watched` mediumint(9) NOT NULL,
  UNIQUE KEY `watch_watcher_idx` (`watcher`,`watched`),
  KEY `watch_watched_idx` (`watched`),
  CONSTRAINT `fk_watch_watched_profiles_userid` FOREIGN KEY (`watched`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_watch_watcher_profiles_userid` FOREIGN KEY (`watcher`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `watch`
--

LOCK TABLES `watch` WRITE;
/*!40000 ALTER TABLE `watch` DISABLE KEYS */;
INSERT INTO `watch` VALUES (4,5);
/*!40000 ALTER TABLE `watch` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whine_events`
--

DROP TABLE IF EXISTS `whine_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whine_events` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `owner_userid` mediumint(9) NOT NULL,
  `subject` varchar(128) DEFAULT NULL,
  `body` mediumtext DEFAULT NULL,
  `mailifnobugs` tinyint(4) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `fk_whine_events_owner_userid_profiles_userid` (`owner_userid`),
  CONSTRAINT `fk_whine_events_owner_userid_profiles_userid` FOREIGN KEY (`owner_userid`) REFERENCES `profiles` (`userid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whine_events`
--

LOCK TABLES `whine_events` WRITE;
/*!40000 ALTER TABLE `whine_events` DISABLE KEYS */;
INSERT INTO `whine_events` VALUES (3,4,'Seed weekly whine','Seed whine body',0);
/*!40000 ALTER TABLE `whine_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whine_queries`
--

DROP TABLE IF EXISTS `whine_queries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whine_queries` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `eventid` mediumint(9) NOT NULL,
  `query_name` varchar(64) NOT NULL DEFAULT '',
  `sortkey` smallint(6) NOT NULL DEFAULT 0,
  `onemailperbug` tinyint(4) NOT NULL DEFAULT 0,
  `title` varchar(128) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `whine_queries_eventid_idx` (`eventid`),
  CONSTRAINT `fk_whine_queries_eventid_whine_events_id` FOREIGN KEY (`eventid`) REFERENCES `whine_events` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whine_queries`
--

LOCK TABLES `whine_queries` WRITE;
/*!40000 ALTER TABLE `whine_queries` DISABLE KEYS */;
INSERT INTO `whine_queries` VALUES (3,3,'Seed open bugs',0,0,'Open seed bugs');
/*!40000 ALTER TABLE `whine_queries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `whine_schedules`
--

DROP TABLE IF EXISTS `whine_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `whine_schedules` (
  `id` mediumint(9) NOT NULL AUTO_INCREMENT,
  `eventid` mediumint(9) NOT NULL,
  `run_day` varchar(32) DEFAULT NULL,
  `run_time` varchar(32) DEFAULT NULL,
  `run_next` datetime DEFAULT NULL,
  `mailto` mediumint(9) NOT NULL,
  `mailto_type` smallint(6) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `whine_schedules_run_next_idx` (`run_next`),
  KEY `whine_schedules_eventid_idx` (`eventid`),
  CONSTRAINT `fk_whine_schedules_eventid_whine_events_id` FOREIGN KEY (`eventid`) REFERENCES `whine_events` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_520_ci ROW_FORMAT=COMPRESSED;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `whine_schedules`
--

LOCK TABLES `whine_schedules` WRITE;
/*!40000 ALTER TABLE `whine_schedules` DISABLE KEYS */;
INSERT INTO `whine_schedules` VALUES (5,3,'Sun','02:00','2020-06-21 02:00:00',5,0);
INSERT INTO `whine_schedules` VALUES (6,3,'Sun','02:00','2020-06-21 02:00:00',8,1);
/*!40000 ALTER TABLE `whine_schedules` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-20  7:44:00
SET FOREIGN_KEY_CHECKS=1;
