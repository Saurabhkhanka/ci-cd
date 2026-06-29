FROM nginx:alpine

# Copy local frontend files into the Nginx container's public HTML directory
COPY . /usr/share/nginx/html

# Expose port 80 for Nginx web server
EXPOSE 80

# Run Nginx in the foreground to keep the container active
CMD ["nginx", "-g", "daemon off;"]
