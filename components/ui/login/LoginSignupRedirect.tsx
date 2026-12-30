import Link from "next/link"

interface LoginSignupRedirectProps {
    text: string;
    link: string;
}

const LoginSignupRedirect = ({ text, link }: LoginSignupRedirectProps) => {

    return (
        <div className='my-4'>
            <h4 className='text-[#8888AA] text-sm text-center'>{text.split("?")[0]}?
                {" "} <Link href={`${link}`} className='text-[#C0392B] hover:text-[#E74C3C] transition-colors'>{text.split("?")[1]}</Link>
            </h4>
        </div>
    )
}

export default LoginSignupRedirect