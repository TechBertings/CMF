import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const CreditLimit = () => {
  const config = {
    tableName: 'CreditLimit',
    title: 'Credit Limit ',
    singularTitle: '',
    codePrefix: 'CREDL',
    codeField: 'CreditLimitCode',
    nameField: 'CreditLimit',
    placeholder: 'e.g.,'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default CreditLimit;