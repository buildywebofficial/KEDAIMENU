FROM php:8.2-apache

# Install ekstensi dan dependency OS yang dibutuhkan
RUN apt-get update && apt-get install -y git unzip && \
    docker-php-ext-install pdo pdo_mysql

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Aktifkan mod_rewrite Apache
RUN a2enmod rewrite

# Ubah konfigurasi Apache agar mengizinkan .htaccess (AllowOverride All)
RUN sed -i '/<Directory \/var\/www\/>/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf

# HARDENING KEAMANAN: folder /uploads HANYA untuk aset statis (gambar).
# Matikan segala eksekusi script di sana pada level config Apache (bukan cuma .htaccess),
# supaya proteksi tetap ada meski volume uploads di-recreate dari nol.
# Ini defense-in-depth terhadap upload webshell; perbaikan utama ada di validasi
# ekstensi berbasis MIME di api/v1/store/upload-logo.php & api/v1/menu/items.php.
RUN printf '%s\n' \
    '<Directory /var/www/html/uploads>' \
    '    <FilesMatch "(?i)\.(php|php[0-9]|phtml|phps|phar|pht|inc|cgi|pl|py|sh|asp|aspx|jsp)$">' \
    '        Require all denied' \
    '    </FilesMatch>' \
    '    RemoveHandler .php .php3 .php4 .php5 .php7 .phtml .phar .pht .cgi .pl .py' \
    '    AddType text/plain .php .php3 .php4 .php5 .php7 .phtml .phar .pht .inc' \
    '    Options -ExecCGI' \
    '</Directory>' \
    > /etc/apache2/conf-available/harden-uploads.conf && \
    a2enconf harden-uploads

# Set working directory
WORKDIR /var/www/html

# Copy semua file ke dalam container
COPY . /var/www/html/

# Install PHP dependencies menggunakan composer
RUN composer install --no-dev --optimize-autoloader

# Atur permission khusus untuk folder uploads (agar bisa di-write oleh user www-data dari apache)
RUN mkdir -p /var/www/html/uploads && \
    chown -R www-data:www-data /var/www/html/uploads && \
    chmod -R 777 /var/www/html/uploads

# Expose port 80
EXPOSE 80
