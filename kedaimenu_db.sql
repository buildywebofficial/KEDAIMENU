-- MySQL dump 10.13  Distrib 8.0.35, for Win64 (x86_64)
--
-- Host: localhost    Database: kedaimenu
-- ------------------------------------------------------
-- Server version	8.0.35

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `addon_groups`
--

DROP TABLE IF EXISTS `addon_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addon_groups` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `name` varchar(100) NOT NULL,
  `selection_type` enum('single','multiple') NOT NULL,
  `is_required` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `addon_groups_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addon_groups`
--

LOCK TABLES `addon_groups` WRITE;
/*!40000 ALTER TABLE `addon_groups` DISABLE KEYS */;
INSERT INTO `addon_groups` VALUES (1,2,'Ukuran Minuman Tipe A (Kopi Susu / Coklat / Matcha)','single',1),(2,2,'Ukuran Minuman Tipe B (Seri Susu / Milk)','single',1),(3,2,'Makanan Tambahan (Untuk Indomie / Nasi)','single',0);
/*!40000 ALTER TABLE `addon_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `addons`
--

DROP TABLE IF EXISTS `addons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addons` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `addon_group_id` bigint NOT NULL,
  `name` varchar(100) NOT NULL,
  `price` decimal(10,2) DEFAULT '0.00',
  PRIMARY KEY (`id`),
  KEY `addon_group_id` (`addon_group_id`),
  CONSTRAINT `addons_ibfk_1` FOREIGN KEY (`addon_group_id`) REFERENCES `addon_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `addons`
--

LOCK TABLES `addons` WRITE;
/*!40000 ALTER TABLE `addons` DISABLE KEYS */;
INSERT INTO `addons` VALUES (1,1,'Cup S',0.00),(2,1,'Cup M',8000.00),(3,1,'Botol S',8000.00),(4,1,'Botol L',83000.00),(5,2,'Cup S',0.00),(6,2,'Cup M',7000.00),(7,2,'Botol S',7000.00),(8,3,'Telur',3000.00),(9,3,'Nugget',2000.00),(10,3,'Sosis',3000.00),(11,3,'Nasi',3000.00);
/*!40000 ALTER TABLE `addons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_categories`
--

DROP TABLE IF EXISTS `menu_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `name` varchar(100) NOT NULL,
  `sort_order` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `menu_categories_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_categories`
--

LOCK TABLES `menu_categories` WRITE;
/*!40000 ALTER TABLE `menu_categories` DISABLE KEYS */;
INSERT INTO `menu_categories` VALUES (6,2,'COFFE',0,'2026-07-29 15:59:04'),(7,2,'MILK',0,'2026-07-29 15:59:18'),(8,2,'MATCHA',0,'2026-07-29 15:59:31'),(9,2,'TEA & CHOCOLATE',0,'2026-07-29 15:59:54'),(10,2,'MAKANAN',0,'2026-07-29 16:00:10');
/*!40000 ALTER TABLE `menu_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_item_addon_groups`
--

DROP TABLE IF EXISTS `menu_item_addon_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_item_addon_groups` (
  `menu_item_id` bigint NOT NULL,
  `addon_group_id` bigint NOT NULL,
  PRIMARY KEY (`menu_item_id`,`addon_group_id`),
  KEY `addon_group_id` (`addon_group_id`),
  CONSTRAINT `menu_item_addon_groups_ibfk_1` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `menu_item_addon_groups_ibfk_2` FOREIGN KEY (`addon_group_id`) REFERENCES `addon_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_item_addon_groups`
--

LOCK TABLES `menu_item_addon_groups` WRITE;
/*!40000 ALTER TABLE `menu_item_addon_groups` DISABLE KEYS */;
INSERT INTO `menu_item_addon_groups` VALUES (12,1),(13,1),(20,1),(28,1),(29,1),(30,1),(31,1),(32,1),(33,1),(22,2),(23,2),(24,2),(25,2),(26,2),(27,2),(9,3),(10,3),(11,3);
/*!40000 ALTER TABLE `menu_item_addon_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_items`
--

DROP TABLE IF EXISTS `menu_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `menu_category_id` bigint NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `is_available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  KEY `menu_category_id` (`menu_category_id`),
  CONSTRAINT `menu_items_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `menu_items_ibfk_2` FOREIGN KEY (`menu_category_id`) REFERENCES `menu_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_items`
--

LOCK TABLES `menu_items` WRITE;
/*!40000 ALTER TABLE `menu_items` DISABLE KEYS */;
INSERT INTO `menu_items` VALUES (3,2,10,'Mix Platter','Camilan campur lengkap untuk teman nongkrong.',18000.00,NULL,1,'2026-07-29 16:00:56','2026-07-29 16:00:56'),(4,2,10,'French Fries','Kentang goreng renyah dan gurih.',15000.00,NULL,1,'2026-07-29 16:01:25','2026-07-29 16:01:25'),(5,2,10,'Nugget','Nugget ayam goreng renyah isi beberapa potong.',15000.00,NULL,1,'2026-07-29 16:02:49','2026-07-29 16:02:49'),(6,2,10,'Sosis','Sosis sapi goreng spesial.',15000.00,NULL,1,'2026-07-29 16:03:08','2026-07-29 16:03:08'),(7,2,10,'Tahu Walik','Tahu walik khas Banyuwangi yang renyah di luar kenyal di dalam.',15000.00,NULL,1,'2026-07-29 16:03:34','2026-07-29 16:03:34'),(8,2,10,'Tahu Bakso','Tahu isi daging sapi cincang pilihan.',15000.00,NULL,1,'2026-07-29 16:04:13','2026-07-29 16:04:13'),(9,2,10,'Mie Nyemek','Mie bumbu nyemek gurih pedas manis. (Bisa tambah topping)',15000.00,NULL,1,'2026-07-29 16:04:44','2026-07-29 16:04:44'),(10,2,10,'Mie Goreng','Mie goreng instan dengan racikan bumbu tambahan. (Bisa tambah topping)',10000.00,NULL,1,'2026-07-29 16:05:19','2026-07-29 16:05:19'),(11,2,10,'Mie Kuah','Mie kuah instan hangat. (Bisa tambah topping)',10000.00,NULL,1,'2026-07-29 16:06:23','2026-07-29 16:06:23'),(12,2,9,'Chocolate Signature','Minuman coklat pekat khas racikan Lokabrew. (Best Seller)',12000.00,NULL,1,'2026-07-29 16:07:24','2026-07-29 16:07:24'),(13,2,9,'Dark Chocolate','Coklat hitam premium bagi pecinta rasa coklat murni.',12000.00,NULL,1,'2026-07-29 16:08:10','2026-07-29 16:08:10'),(14,2,9,'Thai Tea','Teh Thailand asli dengan susu evaporasi. (Cup M: 18K, Botol S: 18K, Botol L: 85K)',18000.00,NULL,1,'2026-07-29 16:08:45','2026-07-29 16:08:45'),(15,2,9,'Lemon Tea','Teh segar dengan ekstrak lemon. (Hanya Cup M)',12000.00,NULL,1,'2026-07-29 16:09:11','2026-07-29 16:09:11'),(16,2,9,'Strawberry Tea','Teh buah dengan rasa stroberi manis. (Hanya Cup M)',15000.00,NULL,1,'2026-07-29 16:09:37','2026-07-29 16:09:37'),(17,2,9,'Lychee Tea','Teh rasa leci menyegarkan. (Hanya Cup M)',15000.00,NULL,1,'2026-07-29 16:10:22','2026-07-29 16:10:22'),(18,2,9,'Tea','Teh klasik orisinal. (Cup S: 6K, Cup M: 8K)',6000.00,NULL,1,'2026-07-29 16:11:04','2026-07-29 16:11:04'),(19,2,9,'Air Mineral','Air mineral botol. (Hanya Cup S)',5000.00,NULL,1,'2026-07-29 16:11:33','2026-07-29 16:11:33'),(20,2,8,'Signature Matcha Latte','Racikan matcha asli berpadu dengan susu krimi. (Best Seller)',12000.00,NULL,1,'2026-07-29 16:12:01','2026-07-29 16:12:01'),(21,2,8,'Matcha Vanilla Latte','Matcha latte dengan tambahan sirup vanilla. (Cup M: 23K, Botol S: 23K, Botol L: 100K)',13000.00,NULL,1,'2026-07-29 16:12:26','2026-07-29 16:12:26'),(22,2,7,'Milk Brown Sugar','Susu segar dengan saus brown sugar.',8000.00,NULL,1,'2026-07-29 16:12:57','2026-07-29 16:12:57'),(23,2,7,'Milk Palm Sugar','Susu segar dengan manisnya gula aren lokal.',8000.00,NULL,1,'2026-07-29 16:13:16','2026-07-29 16:13:16'),(24,2,7,'Milk Butterscotch','Susu segar berpadu dengan sirup butterscotch.',8000.00,NULL,1,'2026-07-29 16:13:44','2026-07-29 16:13:44'),(25,2,7,'Milk Vanilla','Susu murni dengan rasa vanilla manis.',8000.00,NULL,1,'2026-07-29 16:14:08','2026-07-29 16:14:08'),(26,2,7,'Milk Caramel','Susu murni dengan saus karamel lezat.',8000.00,NULL,1,'2026-07-29 16:14:32','2026-07-29 16:14:32'),(27,2,7,'Milk Hazelnut','Susu murni dengan sirup hazelnut khas Lokabrew.',8000.00,NULL,1,'2026-07-29 16:14:56','2026-07-29 16:14:56'),(28,2,6,'Kopi Susu Lokabrew','Signature kopi susu kebanggaan Lokabrew. (Best Seller)',12000.00,NULL,1,'2026-07-29 16:15:40','2026-07-29 16:15:40'),(29,2,6,'Kopi Susu Butterscotch','Kopi susu dengan perpaduan sirup butterscotch yang legit. (Best Seller)',12000.00,NULL,1,'2026-07-29 16:16:19','2026-07-29 16:16:19'),(30,2,6,'Kopi Susu Butterscotch Palm Sugar','Kombinasi butterscotch dan gula aren murni. (Best Seller)',12000.00,NULL,1,'2026-07-29 16:16:38','2026-07-29 16:16:38'),(31,2,6,'Kopi Susu Hazelnut','Kopi susu dengan aroma hazelnut panggang. (Best Seller)',12000.00,NULL,1,'2026-07-29 16:16:59','2026-07-29 16:16:59'),(32,2,6,'Kopi Susu Caramel','Kopi susu manis dengan saus karamel pilihan.',12000.00,NULL,1,'2026-07-29 16:17:25','2026-07-29 16:17:25'),(33,2,6,'Kopi Susu Vanilla','Kopi susu klasik dengan sentuhan vanilla.',12000.00,NULL,1,'2026-07-29 16:17:46','2026-07-29 16:17:46'),(34,2,6,'Seasalt Butterscotch Latte','Gurihnya sea salt dipadu manisnya butterscotch latte. (Best Seller, Hanya Cup M',23000.00,NULL,1,'2026-07-29 16:18:45','2026-07-29 16:18:45'),(35,2,6,'Seasalt Palmsugar Latte','Perpaduan sea salt dan gula aren latte. (Hanya Cup M)',23000.00,NULL,1,'2026-07-29 16:19:19','2026-07-29 16:19:19'),(36,2,6,'Seasalt Caramel Latte','Latte karamel dengan lapisan krim sea salt. (Hanya Cup M)',23000.00,NULL,1,'2026-07-29 16:19:56','2026-07-29 16:19:56'),(37,2,6,'Americano','Kopi hitam klasik. (Cup M / Botol S)',12000.00,NULL,1,'2026-07-29 16:22:12','2026-07-29 16:22:12'),(38,2,6,'Kopi Tubruk','Kopi hitam tubruk tradisional. (Hanya Cup M)',7000.00,NULL,1,'2026-07-29 16:22:30','2026-07-29 16:22:30');
/*!40000 ALTER TABLE `menu_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `music_presets`
--

DROP TABLE IF EXISTS `music_presets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `music_presets` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `artist` varchar(100) DEFAULT NULL,
  `file_url` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `music_presets`
--

LOCK TABLES `music_presets` WRITE;
/*!40000 ALTER TABLE `music_presets` DISABLE KEYS */;
/*!40000 ALTER TABLE `music_presets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_item_addons`
--

DROP TABLE IF EXISTS `order_item_addons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_item_addons` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_item_id` bigint NOT NULL,
  `addon_id` bigint DEFAULT NULL,
  `addon_name_snapshot` varchar(100) NOT NULL,
  `price_at_order` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_item_id` (`order_item_id`),
  KEY `addon_id` (`addon_id`),
  CONSTRAINT `order_item_addons_ibfk_1` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_item_addons_ibfk_2` FOREIGN KEY (`addon_id`) REFERENCES `addons` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item_addons`
--

LOCK TABLES `order_item_addons` WRITE;
/*!40000 ALTER TABLE `order_item_addons` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_item_addons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` bigint NOT NULL,
  `menu_item_id` bigint DEFAULT NULL,
  `item_name_snapshot` varchar(150) NOT NULL,
  `price_at_order` decimal(10,2) NOT NULL,
  `qty` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `menu_item_id` (`menu_item_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,2,NULL,'Kopi Susu Gula Aren',18000.00,2),(2,3,NULL,'Kopi Susu Gula Aren',18000.00,1),(3,4,NULL,'Kopi Susu Gula Aren',18000.00,1),(4,5,NULL,'Kopi Susu Gula Aren',18000.00,1);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `table_id` bigint DEFAULT NULL,
  `customer_name` varchar(100) DEFAULT NULL,
  `customer_phone` varchar(20) DEFAULT NULL,
  `status` enum('pending','processing','ready','completed','cancelled') DEFAULT 'pending',
  `total` decimal(10,2) NOT NULL,
  `payment_method` enum('COD','QRIS') DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  KEY `table_id` (`table_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`table_id`) REFERENCES `table_qr` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (2,2,NULL,'Budi Santoso','081234567890','completed',36000.00,'COD','2026-07-23 05:40:54','2026-07-25 12:42:50'),(3,2,NULL,'Rhegysa','083195069896','completed',18000.00,'COD','2026-07-25 12:38:25','2026-07-25 12:42:26'),(4,2,NULL,'Sasa','08111101018','processing',18000.00,'COD','2026-07-25 12:43:17','2026-07-25 13:00:11'),(5,2,NULL,'Bimbi','0897895890','pending',18000.00,'COD','2026-07-26 09:08:28','2026-07-26 09:08:28');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_categories`
--

DROP TABLE IF EXISTS `store_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_categories`
--

LOCK TABLES `store_categories` WRITE;
/*!40000 ALTER TABLE `store_categories` DISABLE KEYS */;
INSERT INTO `store_categories` VALUES (1,'Kopi');
/*!40000 ALTER TABLE `store_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_music_selections`
--

DROP TABLE IF EXISTS `store_music_selections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_music_selections` (
  `store_id` bigint NOT NULL,
  `music_preset_id` bigint DEFAULT NULL,
  `is_playing` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`store_id`),
  KEY `music_preset_id` (`music_preset_id`),
  CONSTRAINT `store_music_selections_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `store_music_selections_ibfk_2` FOREIGN KEY (`music_preset_id`) REFERENCES `music_presets` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_music_selections`
--

LOCK TABLES `store_music_selections` WRITE;
/*!40000 ALTER TABLE `store_music_selections` DISABLE KEYS */;
/*!40000 ALTER TABLE `store_music_selections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stores`
--

DROP TABLE IF EXISTS `stores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stores` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `owner_id` bigint NOT NULL,
  `category_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `slogan` varchar(150) DEFAULT NULL,
  `subdomain` varchar(50) NOT NULL,
  `logo_url` varchar(255) DEFAULT NULL,
  `theme_color` varchar(20) DEFAULT '#BB7A46',
  `order_online_enabled` tinyint(1) DEFAULT '0',
  `wa_gateway_enabled` tinyint(1) DEFAULT '0',
  `music_enabled` tinyint(1) DEFAULT '0',
  `status` enum('active','suspended') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `subdomain` (`subdomain`),
  KEY `owner_id` (`owner_id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `stores_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `stores_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `store_categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stores`
--

LOCK TABLES `stores` WRITE;
/*!40000 ALTER TABLE `stores` DISABLE KEYS */;
INSERT INTO `stores` VALUES (1,1,1,'Kedai Kopi ABC',NULL,'kopiabc',NULL,'#BB7A46',0,0,0,'active','2026-07-10 11:42:41','2026-07-10 11:42:41'),(2,2,1,'LOKABREW','Brewed for Everyone','lokabrew','/uploads/2/logo/logo_1785319930.png','#790d12',0,0,0,'active','2026-07-14 11:23:21','2026-07-29 10:18:50');
/*!40000 ALTER TABLE `stores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subscriptions`
--

DROP TABLE IF EXISTS `subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subscriptions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `plan` enum('trial','basic','pro') NOT NULL,
  `status` enum('active','expired') NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `subscriptions_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subscriptions`
--

LOCK TABLES `subscriptions` WRITE;
/*!40000 ALTER TABLE `subscriptions` DISABLE KEYS */;
/*!40000 ALTER TABLE `subscriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `table_qr`
--

DROP TABLE IF EXISTS `table_qr`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `table_qr` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `table_number` varchar(10) NOT NULL,
  `qr_code_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `table_qr_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `table_qr`
--

LOCK TABLES `table_qr` WRITE;
/*!40000 ALTER TABLE `table_qr` DISABLE KEYS */;
/*!40000 ALTER TABLE `table_qr` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('super_admin','owner','staff') NOT NULL,
  `store_id` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `store_id` (`store_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Budi','budi@test.com','$2y$10$dz8jTkwDB/8MurasxCdaYOYq47hixv91PWP9Bhf8cXvkzJg9c64za','owner',1,'2026-07-10 11:40:50','2026-07-29 07:56:10'),(2,'Sasa','sasa@test.com','$2y$10$dz8jTkwDB/8MurasxCdaYOYq47hixv91PWP9Bhf8cXvkzJg9c64za','owner',2,'2026-07-10 11:53:48','2026-07-25 13:55:43');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `voucher_usage`
--

DROP TABLE IF EXISTS `voucher_usage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `voucher_usage` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `voucher_id` bigint NOT NULL,
  `order_id` bigint NOT NULL,
  `discount_amount` decimal(10,2) NOT NULL,
  `used_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `voucher_id` (`voucher_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `voucher_usage_ibfk_1` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `voucher_usage_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `voucher_usage`
--

LOCK TABLES `voucher_usage` WRITE;
/*!40000 ALTER TABLE `voucher_usage` DISABLE KEYS */;
/*!40000 ALTER TABLE `voucher_usage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vouchers`
--

DROP TABLE IF EXISTS `vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vouchers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `code` varchar(20) NOT NULL,
  `type` enum('percent','nominal') NOT NULL,
  `value` decimal(10,2) NOT NULL,
  `quota` int NOT NULL DEFAULT '0',
  `valid_until` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `store_id` (`store_id`,`code`),
  CONSTRAINT `vouchers_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vouchers`
--

LOCK TABLES `vouchers` WRITE;
/*!40000 ALTER TABLE `vouchers` DISABLE KEYS */;
/*!40000 ALTER TABLE `vouchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wa_logs`
--

DROP TABLE IF EXISTS `wa_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wa_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `store_id` bigint NOT NULL,
  `order_id` bigint DEFAULT NULL,
  `phone_number` varchar(20) NOT NULL,
  `message_type` enum('nota','promo','reminder') NOT NULL,
  `status` enum('pending','sent','failed') DEFAULT 'pending',
  `sent_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `store_id` (`store_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `wa_logs_ibfk_1` FOREIGN KEY (`store_id`) REFERENCES `stores` (`id`) ON DELETE CASCADE,
  CONSTRAINT `wa_logs_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wa_logs`
--

LOCK TABLES `wa_logs` WRITE;
/*!40000 ALTER TABLE `wa_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `wa_logs` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-30 10:40:08
