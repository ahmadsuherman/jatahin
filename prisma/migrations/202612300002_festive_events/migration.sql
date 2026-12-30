-- CreateTable
CREATE TABLE `festive_events` (
    `id` VARCHAR(30) NOT NULL,
    `scene` VARCHAR(20) NOT NULL,
    `greeting` VARCHAR(60) NOT NULL,
    `startsOn` DATE NOT NULL,
    `endsOn` DATE NOT NULL,
    `yearly` BOOLEAN NOT NULL DEFAULT false,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `festive_events_published_startsOn_idx`(`published`, `startsOn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `festive_events` ADD CONSTRAINT `festive_events_range_check` CHECK (`endsOn` >= `startsOn`);

-- Jadwal yang sebelumnya tertulis di kode. Ramadan dan Idulfitri 2027 masih perkiraan.
INSERT INTO `festive_events` (`id`, `scene`, `greeting`, `startsOn`, `endsOn`, `yearly`, `updatedAt`) VALUES
    ('acaranatal', 'natal', 'Selamat Hari Natal', '2026-12-24', '2026-12-26', true, CURRENT_TIMESTAMP(3)),
    ('acaratahunbaru', 'tahun-baru', 'Selamat Tahun Baru {tahun}', '2026-12-28', '2027-01-03', true, CURRENT_TIMESTAMP(3)),
    ('acaraimlek2027', 'imlek', 'Selamat Tahun Baru Imlek', '2027-02-05', '2027-02-07', false, CURRENT_TIMESTAMP(3)),
    ('acararamadan2027', 'ramadan', 'Selamat menjalankan ibadah puasa', '2027-02-08', '2027-03-09', false, CURRENT_TIMESTAMP(3)),
    ('acaraidulfitri2027', 'idulfitri', 'Selamat Hari Raya Idulfitri', '2027-03-10', '2027-03-16', false, CURRENT_TIMESTAMP(3)),
    ('acarakemerdekaan', 'kemerdekaan', 'Dirgahayu Indonesia ke-{ke}', '2027-08-14', '2027-08-18', true, CURRENT_TIMESTAMP(3));
