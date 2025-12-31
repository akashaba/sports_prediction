#!/bin/bash
set -e

echo "=== Starting Sports Prediction App ==="

# Create necessary directories
mkdir -p /var/log/supervisor
mkdir -p /var/run/postgresql
chown postgres:postgres /var/run/postgresql

# Initialize PostgreSQL if needed
if [ ! -f "/var/lib/postgresql/14/main/PG_VERSION" ]; then
    echo "Initializing PostgreSQL database..."
    mkdir -p /var/lib/postgresql/14/main
    chown -R postgres:postgres /var/lib/postgresql
    
    su - postgres -c "/usr/lib/postgresql/14/bin/initdb -D /var/lib/postgresql/14/main"
    
    # Configure PostgreSQL
    echo "host all all 0.0.0.0/0 md5" >> /var/lib/postgresql/14/main/pg_hba.conf
    echo "listen_addresses='*'" >> /var/lib/postgresql/14/main/postgresql.conf
    
    # Start PostgreSQL temporarily to create user and database
    su - postgres -c "/usr/lib/postgresql/14/bin/pg_ctl -D /var/lib/postgresql/14/main -l /var/log/postgresql/logfile start -w"
    
    # Create user and database
    su - postgres -c "psql -c \"CREATE USER sportspred WITH PASSWORD 'sportspred';\""
    su - postgres -c "psql -c \"CREATE DATABASE sportspred OWNER sportspred;\""
    su - postgres -c "psql -c \"GRANT ALL PRIVILEGES ON DATABASE sportspred TO sportspred;\""
    
    # Stop PostgreSQL (supervisord will start it)
    su - postgres -c "/usr/lib/postgresql/14/bin/pg_ctl -D /var/lib/postgresql/14/main stop -w"
    
    echo "PostgreSQL initialized successfully!"
fi

# Ensure postgres owns its directories
chown -R postgres:postgres /var/lib/postgresql
chown -R postgres:postgres /var/run/postgresql

echo "Starting all services with supervisord..."
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
