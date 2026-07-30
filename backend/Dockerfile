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
