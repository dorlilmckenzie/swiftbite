
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

resource "aws_key_pair" "swiftbite" {
  key_name   = "swiftbite-ec2-key"
  public_key = file(pathexpand("~/.ssh/swiftbite-ec2-key.pub"))

  tags = {
    Project = "SwiftBite"
  }
}

resource "aws_security_group" "swiftbite" {
  name        = "swiftbite-server-sg"
  description = "Security group for SwiftBite K3s server"

  ingress {
    description = "SSH access from my current IP only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["102.88.108.233/32"]
  }

  ingress {
    description = "SwiftBite web access"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "SwiftBite HTTPS access"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "swiftbite-server-sg"
    Project = "SwiftBite"
  }
}

resource "aws_instance" "swiftbite" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = "t3.small"
  key_name                    = aws_key_pair.swiftbite.key_name
  vpc_security_group_ids      = [aws_security_group.swiftbite.id]
  associate_public_ip_address = true

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  tags = {
    Name    = "swiftbite-server"
    Project = "SwiftBite"
  }
}

output "instance_public_ip" {
  description = "Public IP address of the SwiftBite EC2 server"
  value       = aws_instance.swiftbite.public_ip
}

output "instance_id" {
  description = "EC2 instance ID"
  value       = aws_instance.swiftbite.id
}
