-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Nov 29, 2025 at 09:49 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `photobooth_db`
--

-- --------------------------------------------------------
--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int NOT NULL,
  `photo_id` int NOT NULL,
  `layout_id` int DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `payment_method` enum('cash','gcash') COLLATE utf8mb4_general_ci DEFAULT NULL,
  `status` enum('pending','paid','printing','completed') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `photo_id`, `layout_id`, `amount`, `payment_method`, `status`, `created_at`, `updated_at`) VALUES
(12, 158, 3, 25.00, NULL, 'pending', '2025-11-28 02:13:48', NULL),
(13, 159, 6, 30.00, NULL, 'pending', '2025-11-28 03:04:42', NULL),
(14, 160, 6, 30.00, NULL, 'pending', '2025-11-28 03:10:12', NULL),
(15, 161, 3, 25.00, NULL, 'pending', '2025-11-28 03:31:18', NULL),
(16, 162, 5, 15.00, NULL, 'pending', '2025-11-28 03:31:48', NULL),
(17, 163, 5, 15.00, NULL, 'pending', '2025-11-28 03:49:10', NULL),
(18, 164, 5, 15.00, NULL, 'pending', '2025-11-28 03:49:58', NULL),
(19, 165, 5, 15.00, NULL, 'pending', '2025-11-28 03:52:26', NULL),
(20, 166, 5, 15.00, NULL, 'pending', '2025-11-28 03:57:09', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `photos`
--

CREATE TABLE `photos` (
  `id` int NOT NULL,
  `template_name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `layout_id` int DEFAULT NULL,
  `booth_id` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `photos`
--

INSERT INTO `photos` (`id`, `template_name`, `layout_id`, `booth_id`, `file_name`, `created_at`) VALUES
(153, 'FUture76', NULL, 'booth1', 'default_booth1_2025-11-28T02-09-36-635Z.jpg', '2025-11-28 02:09:36'),
(154, 'D5', NULL, 'booth1', 'default_booth1_2025-11-28T02-09-56-277Z.jpg', '2025-11-28 02:09:56'),
(155, 'Kasadyaan2025', NULL, 'booth1', 'default_booth1_2025-11-28T02-10-15-935Z.jpg', '2025-11-28 02:10:15'),
(156, 'Kasadyaan2025', NULL, 'booth1', 'default_booth1_2025-11-28T02-12-00-382Z.jpg', '2025-11-28 02:12:00'),
(157, 'Kasadyaan2025', NULL, 'booth1', 'default_booth1_2025-11-28T02-12-15-243Z.jpg', '2025-11-28 02:12:15'),
(158, 'null', 3, 'booth1', 'default_booth1_2025-11-28T02-13-48-008Z.jpg', '2025-11-28 02:13:48'),
(159, 'null', 6, 'booth1', 'default_booth1_2025-11-28T03-04-41-957Z.jpg', '2025-11-28 03:04:42'),
(160, 'null', 6, 'booth1', 'default_booth1_2025-11-28T03-10-12-758Z.jpg', '2025-11-28 03:10:12'),
(161, 'null', 3, 'booth1', 'default_booth1_2025-11-28T03-31-18-123Z.jpg', '2025-11-28 03:31:18'),
(162, 'null', 5, 'booth1', 'default_booth1_2025-11-28T03-31-48-082Z.jpg', '2025-11-28 03:31:48'),
(163, 'null', 5, 'booth1', 'default_booth1_2025-11-28T03-49-10-116Z.jpg', '2025-11-28 03:49:10'),
(164, 'null', 5, 'booth1', 'default_booth1_2025-11-28T03-49-57-933Z.jpg', '2025-11-28 03:49:58'),
(165, 'null', 5, 'booth1', 'default_booth1_2025-11-28T03-52-26-595Z.jpg', '2025-11-28 03:52:26'),
(166, 'null', 5, 'booth1', 'default_booth1_2025-11-28T03-57-09-518Z.jpg', '2025-11-28 03:57:09'),
(167, 'D5', NULL, 'booth1', 'default_booth1_2025-11-28T03-59-20-035Z.jpg', '2025-11-28 03:59:20'),
(168, 'Kasadyaan2025', NULL, 'booth1', 'default_booth1_2025-11-28T04-03-32-318Z.jpg', '2025-11-28 04:03:32'),
(169, 'Kasadyaan2025', NULL, 'booth1', 'default_booth1_2025-11-28T04-07-06-812Z.jpg', '2025-11-28 04:07:06'),
(170, 'Kasadyaan2025', NULL, 'booth1', 'default_booth1_2025-11-28T04-11-29-696Z.jpg', '2025-11-28 04:11:29'),
(171, 'D5', NULL, 'booth1', 'default_booth1_2025-11-28T04-12-03-490Z.jpg', '2025-11-28 04:12:03'),
(172, 'D5', NULL, 'booth1', 'default_booth1_2025-11-28T04-12-19-188Z.jpg', '2025-11-28 04:12:19');

-- --------------------------------------------------------

--
-- Table structure for table `photo_layouts`
--

CREATE TABLE `photo_layouts` (
  `id` int NOT NULL,
  `layout_name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `photo_layouts`
--

INSERT INTO `photo_layouts` (`id`, `layout_name`, `price`, `created_at`, `updated_at`) VALUES
(3, 'strip-2x6-4photos', 25.00, '2025-11-20 07:19:49', NULL),
(4, 'strip-2x6-3photos', 20.00, '2025-11-20 07:19:49', NULL),
(5, 'single-4x6v-logo', 15.00, '2025-11-20 07:19:49', NULL),
(6, 'grid-4x6v-4photos', 30.00, '2025-11-20 07:19:49', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_photo` (`photo_id`),
  ADD KEY `fk_layout` (`layout_id`);

--
-- Indexes for table `photos`
--
ALTER TABLE `photos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `layout_id` (`layout_id`);

--
-- Indexes for table `photo_layouts`
--
ALTER TABLE `photo_layouts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `layout_name` (`layout_name`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `photos`
--
ALTER TABLE `photos`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=173;

--
-- AUTO_INCREMENT for table `photo_layouts`
--
ALTER TABLE `photo_layouts`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_layout` FOREIGN KEY (`layout_id`) REFERENCES `photo_layouts` (`id`),
  ADD CONSTRAINT `fk_photo` FOREIGN KEY (`photo_id`) REFERENCES `photos` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `photos`
--
ALTER TABLE `photos`
  ADD CONSTRAINT `photos_ibfk_1` FOREIGN KEY (`layout_id`) REFERENCES `photo_layouts` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
